import { expect } from '@open-wc/testing';

import {
    parseBaselineObject,
    transformToBaselineObject,
} from '../src/Utils.js';
import { statusTypes, browserNameList as BROWSER_IDS } from '../src/Types.js';
import { messages } from '../src/locales/ru/Messages.ru.js';

const STATUS_NO_DATA = {
    badge: messages.no_data.badge,
    supportStatus: statusTypes.NO_DATA,
};

const STATUS_WIDELY = {
    badge: messages.widely.badge,
    supportStatus: statusTypes.WIDELY,
};

describe('parseBaselineObject', () => {
    it('returns a no_data object for missing data', () => {
        expect(parseBaselineObject(null)).to.include(STATUS_NO_DATA);
        expect(parseBaselineObject({})).to.include(STATUS_NO_DATA);
        expect(parseBaselineObject({ status: 'widely' })).to.include(
            STATUS_NO_DATA,
        );
        expect(parseBaselineObject({ versions: '{}' })).to.include(
            STATUS_NO_DATA,
        );
    });

    it('parses a widely-available feature', () => {
        const obj = parseBaselineObject({
            status: 'widely',
            versions: JSON.stringify({
                chrome: '114',
                firefox: '115',
            }),
            date: '2023-06-01',
        });

        expect(obj).to.include(STATUS_WIDELY);
        expect(obj.dates).to.deep.equal({
            fullDate: '1 июня 2023 г.',
            year: '2023',
        });
        expect(obj.showYear).to.equal(false);
        expect(obj.id).to.equal(null);
        expect(obj.specification).to.equal(null);
    });

    it('lists all four browsers in order with default data', () => {
        const obj = parseBaselineObject({
            status: 'limited',
            versions: '{}',
        });

        expect(obj.implementations.map(b => b.id)).to.deep.equal(BROWSER_IDS);
        obj.implementations.forEach(b =>
            expect(b.data).to.deep.equal({ status: 'unavailable' }),
        );
    });

    it('marks browsers from versions as available', () => {
        const obj = parseBaselineObject({
            status: 'widely',
            versions: JSON.stringify({ safari: '16.4' }),
        });

        const safari = obj.implementations.find(b => b.id === 'safari');
        expect(safari.data).to.deep.equal({
            status: 'available',
            version: '16.4',
        });
        const chrome = obj.implementations.find(b => b.id === 'chrome');
        expect(chrome.data).to.deep.equal({ status: 'no_data' });
    });

    it('falls back to no_data for an invalid status value', () => {
        const obj = parseBaselineObject({
            status: 'not-a-status',
            versions: '{}',
        });

        expect(obj.supportStatus).to.equal(statusTypes.NO_DATA);
        expect(obj.badge).to.equal(messages.no_data.badge);
    });

    it('does not fail on a broken versions JSON string', () => {
        const obj = parseBaselineObject({
            status: 'widely',
            versions: '{broken json',
        });

        expect(obj.implementations.map(b => b.id)).to.deep.equal(BROWSER_IDS);
        expect(obj.badge).to.equal(messages.widely.badge);
    });

    it('shows year only for newly with a known date', () => {
        const obj = parseBaselineObject({
            status: 'newly',
            versions: '{}',
            date: '2024-05-15',
        });

        expect(obj.showYear).to.equal(true);
        expect(obj.dates.year).to.equal('2024');
        expect(obj.description.text).to.contain(messages.date);

        const noDate = parseBaselineObject({
            status: 'newly',
            versions: '{}',
        });
        expect(noDate.showYear).to.equal(false);
        expect(noDate.dates).to.deep.equal({ fullDate: '', year: '' });
    });

    it('builds an aria label from badge and browser statuses', () => {
        const obj = parseBaselineObject({
            status: 'widely',
            versions: JSON.stringify({ chrome: '114' }),
        });

        expect(obj.ariaLabel).to.contain(messages.widely.badge);
        expect(obj.ariaLabel).to.contain(
            `${messages.supported.chrome}: ${messages.supportedStatus.available}, ${messages.fromVersion} 114.`,
        );
        expect(obj.ariaLabel).to.contain(
            `${messages.supported.safari}: ${messages.supportedStatus.no_data}.`,
        );
    });
});

describe('transformToBaselineObject', () => {
    it('returns an empty no_data object for missing response', () => {
        expect(transformToBaselineObject(undefined)).to.include(STATUS_NO_DATA);
        expect(transformToBaselineObject({})).to.include(STATUS_NO_DATA);
        expect(transformToBaselineObject(null)).to.include(STATUS_NO_DATA);
    });

    it('uses unknownName as name for an empty response', () => {
        expect(transformToBaselineObject({}).name).to.equal(
            messages.unknownName,
        );
    });

    it('transforms an API response into a baseline object', () => {
        const obj = transformToBaselineObject({
            name: 'Array.prototype.at()',
            feature_id: 'array-at',
            baseline: {
                status: 'widely',
                low_date: '2022-01-01',
                high_date: '2023-06-01',
            },
            browser_implementations: {
                chrome: { status: 'available', version: '92' },
                firefox: { status: 'available', version: '90' },
                safari: { status: 'available', version: '15.4' },
                edge: { status: 'available', version: '92' },
            },
            spec: {
                links: [
                    {
                        link: 'https://tc39.es/proposal-relative-indexing-method/',
                    },
                ],
            },
        });

        expect(obj.name).to.equal('Array.prototype.at()');
        expect(obj.id).to.equal('array-at');
        expect(obj).to.include(STATUS_WIDELY);
        expect(obj.dates.year).to.equal('2023');
        expect(obj.description.featureLink).to.contain('array-at');
        expect(obj.description.specLinks).to.deep.equal([
            'https://tc39.es/proposal-relative-indexing-method/',
        ]);
    });

    it('keeps the API support status as is', () => {
        const obj = transformToBaselineObject({
            baseline: { status: 'newly', low_date: '2024-02-01' },
        });

        expect(obj.supportStatus).to.equal(statusTypes.NEWLY);
        expect(obj.showYear).to.equal(true);
        expect(obj.badge).to.equal(messages.newly.badge);
    });

    it('does not fail when spec has no links', () => {
        const obj = transformToBaselineObject({
            baseline: { status: 'widely' },
            spec: {},
        });
        expect(obj.description.specLinks).to.equal(undefined);

        const emptyLinks = transformToBaselineObject({
            baseline: { status: 'widely' },
            spec: { links: [] },
        });
        expect(emptyLinks.description.specLinks).to.deep.equal([]);
    });

    it('falls back to no_data for a status unknown to messages', () => {
        const obj = transformToBaselineObject({
            baseline: { status: 'weird-status' },
        });

        expect(obj).to.include(STATUS_NO_DATA);
    });

    it('fills missing browsers with unknown implementation data', () => {
        const obj = transformToBaselineObject({
            baseline: { status: 'widely' },
            browser_implementations: {
                chrome: { status: 'available' },
            },
        });

        expect(obj.implementations.map(b => b.id)).to.deep.equal(BROWSER_IDS);
        const firefox = obj.implementations.find(b => b.id === 'firefox');
        expect(firefox.data).to.deep.equal({ status: 'no_data' });
    });

    it('marks the aria label as unknown for a no_data feature', () => {
        const obj = transformToBaselineObject({});

        expect(obj.ariaLabel).to.contain(messages.no_data.badge);
        BROWSER_IDS.forEach(id =>
            expect(obj.ariaLabel).to.contain(
                `${messages.supported[id]}: ${messages.supportedStatus.no_data}.`,
            ),
        );
    });

    it('uses feature_id as name when name is absent', () => {
        const obj = transformToBaselineObject({
            feature_id: 'view-transitions',
        });

        expect(obj.name).to.equal('view-transitions');
    });
});
