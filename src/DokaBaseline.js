import { html, css, LitElement } from 'lit';
import { Task } from '@lit/task';
// eslint-disable-next-line no-unused-vars
import BaselineIcon from '../libs/baseline-status/baseline-icon';
import { SUPPORT_ICONS } from '../libs/baseline-status/support-icons';
import {
    transformToBaselineObject,
    getLoadingMessage,
    parseBaselineObject,
} from './Utils';

export class DokaBaseline extends LitElement {
    static get styles() {
        return css`
            :host {
                --limited: 31 100% 39%;
                --newly: 214 82% 51%;
                --widely: 137 65% 34%;
                --no_data: 0 0% 44%;

                --limited-dark: 34 74% 35%;
                --newly-dark: 218 100% 72%;
                --widely-dark: 138 49% 51%;
                --no_data-dark: 0 0% 44%;
                --color-fade: light-dark(hsl(0 0% 82%), hsl(220 7% 28%));

                --doka-baseline-limited-color: light-dark(
                    hsl(var(--limited)),
                    hsl(var(--limited-dark))
                );
                --doka-baseline-newly-color: light-dark(
                    hsl(var(--newly)),
                    hsl(var(--newly-dark))
                );
                --doka-baseline-widely-color: light-dark(
                    hsl(var(--widely)),
                    hsl(var(--widely-dark))
                );
                --doka-baseline-no_data-color: light-dark(
                    hsl(var(--no_data)),
                    hsl(var(--no_data-dark))
                );

                --doka-baseline-limited-badge: light-dark(#ffe6c9, #6b4310);
                --doka-baseline-limited-text: light-dark(#7a3d00, #ffe3bd);
                --doka-baseline-newly-badge: light-dark(#dce9ff, #21457f);
                --doka-baseline-newly-text: light-dark(#0f4bb0, #dbe8ff);
                --doka-baseline-widely-badge: light-dark(#d6f3de, #1a5530);
                --doka-baseline-widely-text: light-dark(#0d5a26, #d0f5da);

                --doka-baseline-color-border: light-dark(
                    hsl(0, 0%, 85%),
                    hsl(0, 0%, 50%)
                );

                --doka-baseline-badge-color: hsl(0, 0%, 100%);
                --doka-baseline-font-size: var(--font-size-m, 14px);
                --doka-baseline-link-color: var(--text-color, inherit);
                --doka-baseline-stroke-color: var(
                    --stroke-color,
                    var(--doka-baseline-color-border)
                );
                --doka-baseline-max-width: 1440px;

                display: block;
                max-width: var(--doka-baseline-max-width);
            }

            .doka-baseline {
                padding: 0 1rem;
                font-size: var(--doka-baseline-font-size);
                font-style: normal;
                border: 1px solid var(--color-fade);
                border-radius: 6px;

                details[open] {
                    padding-bottom: 1px;

                    .browser-version {
                        visibility: visible;
                    }
                }
            }

            .doka-baseline.with-name {
                padding-top: 2px;
            }

            .doka-baseline.loading {
                pointer-events: none;
                border: 1px dashed var(--doka-baseline-color-border);
                background: transparent;
            }

            .loading-row {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                padding: 16px 0;
                color: var(--doka-baseline-no_data-color);
                font-size: 16px;
            }

            .loading-indicator {
                width: 1em;
                height: 1em;
                border-radius: 50%;
                border: 2px solid var(--doka-baseline-color-border);
                border-top-color: transparent;
                animation: doka-baseline-spin 1s linear infinite;
            }

            @keyframes doka-baseline-spin {
                to {
                    transform: rotate(360deg);
                }
            }

            .doka-baseline.limited {
                .badge {
                    background: var(--doka-baseline-limited-badge);
                    color: var(--doka-baseline-limited-text);
                }
            }

            .doka-baseline.newly {
                .badge {
                    background: var(--doka-baseline-newly-badge);
                    color: var(--doka-baseline-newly-text);
                }
            }

            .doka-baseline.widely {
                .badge {
                    background: var(--doka-baseline-widely-badge);
                    color: var(--doka-baseline-widely-text);
                }
            }

            .doka-baseline.no_data {
                .badge {
                    background: var(--doka-baseline-no_data-color);
                }
                border: solid 1px var(--doka-baseline-color-border);
            }

            .name {
                font-weight: normal;
                font-size: 20px;
                margin: 0;
                padding-top: 8px;
            }

            .status-container {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                flex: 1;
                gap: 1rem;
            }

            .status-title {
                display: flex;
                align-items: center;
                white-space: nowrap;
                gap: 0.5rem;
                line-height: 24px;
            }

            .badge {
                padding: 0 10px;
                font-size: 16px;
                border-radius: 6px;
                color: var(--doka-baseline-badge-color);
            }

            .browsers {
                display: flex;
                gap: 16px;
                max-width: 200px;
                font-size: 0;
            }

            .browsers .browser-support {
                white-space: nowrap;
                position: relative;
                line-height: normal;
            }

            .browser-icon {
                background-position: 50%;
                background-repeat: no-repeat;
                background-size: cover;
                width: 22px;
                height: 22px;
                display: inline-block;
            }

            .browser-icon.chrome {
                background-image: url(/icons/chrome.svg);
            }

            .browser-icon.edge {
                background-image: url(/icons/edge.svg);
            }

            .browser-icon.firefox {
                background-image: url(/icons/firefox.svg);
            }

            .browser-icon.safari {
                background-image: url(/icons/safari.svg);
            }

            .support-widely,
            .support-available {
                color: var(--doka-baseline-widely-color);
            }

            .browsers.newly {
                .support-available {
                    color: var(--doka-baseline-newly-color);
                }
            }

            .support-unavailable {
                color: var(--doka-baseline-limited-color);
            }

            .support-no_data {
                color: var(--doka-baseline-no_data-color);
            }

            .browser-version {
                visibility: hidden;
                position: absolute;
                width: 50%;
                text-align: center;
                font-size: 14px;
                font-weight: normal;
            }

            summary {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 16px;
                padding: 16px 0;
                cursor: pointer;
                line-height: 24px;
                font-size: 16px;
            }

            details > summary .open-icon {
                display: grid;
                place-items: center;
                height: 24px;
                color: inherit;
            }

            details > summary .open-icon svg {
                transition: transform 0.3s;
            }

            details[open] summary .open-icon svg {
                transform: rotate(180deg);
            }

            details {
                p + p {
                    margin-top: 12px;
                    margin-bottom: 16px;
                }

                p.link-list a {
                    margin-right: 1rem;
                }

                a,
                a:active,
                a:visited {
                    text-decoration-color: var(--doka-baseline-stroke-color);
                    color: var(--doka-baseline-link-color);
                    text-underline-offset: 0.125em;
                }
            }

            @media (width < 600px) {
                summary {
                    gap: 12px;
                }

                .browsers {
                    gap: 8px;
                }
            }

            @media (width < 550px) {
                summary {
                    align-items: flex-start;
                }

                .status-container {
                    row-gap: 12px;
                }

                baseline-icon {
                    margin-top: 2px;
                }
            }

            @media (width < 360px) {
                .doka-baseline {
                    padding: 0 12px;
                }

                .badge {
                    font-size: 14px;
                }
            }
        `;
    }

    static properties = {
        groupId: { type: String },
        showName: { type: String },
        showFeatLink: { type: String },
        showSpecLinks: { type: String },
        statusInfo: { type: String },
        dateInfo: { type: String },
        versionsInfo: { type: String },
    };

    constructor() {
        super();
        this.groupId = '';
        this.showFeatLink = 'false';
        this.showName = 'false';
        this.showSpecLinks = 'false';
        this.statusInfo = '';
        this.dateInfo = '';
        this.versionsInfo = '';
    }

    fetchData = new Task(this, {
        task: async ([id], { signal }) => {
            if (!id) return {};
            const url = `https://api.webstatus.dev/v1/features/${id}`;
            const response = await fetch(url, { signal, cache: 'force-cache' });

            if (!response.ok) {
                throw new Error(response.status);
            }

            return response.json();
        },
        args: () => [this.groupId],
    });

    renderStatusTitle(baselineObj) {
        const { badge, dates, showYear } = baselineObj;
        return html`
            <div class="status-title">
                <span class="badge">${badge}</span>${
                    showYear ? `${dates.year}` : ''
                }
            </div>
        `;
    }

    renderBrowserSupport(browser) {
        const { id, data } = browser;
        const { status = 'unavailable', version } = data;

        return html`
            <span class="browser-support">
                <span class="browser-icon ${id}"></span>
                <browser-support-icon class="support-${status}">
                    ${SUPPORT_ICONS[status]}
                </browser-support-icon>
                ${
                    version
                        ? html`<div class="browser-version">${version}</div>`
                        : ''
                }
            </span>
        `;
    }

    renderImplementationsInfo(baselineObj) {
        const { implementations, supportStatus } = baselineObj;

        return html`
            <div class="browsers ${supportStatus}">
                ${implementations.map(browser =>
                    this.renderBrowserSupport(browser),
                )}
            </div>
        `;
    }

    renderLink(link, linkTxt) {
        return html`
            <a href=${link} target="_blank" rel="noopener noreferrer"
                >${linkTxt}
            </a>
        `;
    }

    renderDescription(baselineObj) {
        const { description } = baselineObj;
        const { text, featureLink, featureLinkText, specLinks, specLinkText } =
            description;
        const showFeatLink =
            this.showFeatLink === 'true' && Boolean(featureLink);
        const showSpecLinks =
            this.showSpecLinks === 'true' && Boolean(specLinks);
        const showLinks = showFeatLink || showSpecLinks;

        return html`
            <p>${text}</p>
            ${
                showLinks
                    ? html`
                          <p class="link-list">
                              ${
                                  showFeatLink
                                      ? this.renderLink(
                                            featureLink,
                                            featureLinkText,
                                        )
                                      : ''
                              }
                              ${
                                  showSpecLinks
                                      ? specLinks.map(link =>
                                            this.renderLink(link, specLinkText),
                                        )
                                      : ''
                              }
                          </p>
                      `
                    : ''
            }
        `;
    }

    renderName(name) {
        if (this.showName === 'true') {
            return html`<div class="name">${name}</div>`;
        }
        return null;
    }

    renderBaseline(baselineObj) {
        if (baselineObj === null) {
            return null;
        }

        const { name, ariaLabel, supportStatus } = baselineObj;

        const mainClass = `doka-baseline ${supportStatus}${this.showName === 'true' ? ' with-name' : ''}${baselineObj.loading ? ' loading' : ''}`;

        return html`
            <div class=${mainClass}>
                ${this.renderName(name)}
                <details>
                    <summary aria-label="${ariaLabel}">
                        <baseline-icon
                            support="${supportStatus}"
                            aria-hidden="true"
                        ></baseline-icon>
                        <div class="status-container" aria-hidden="true">
                            ${this.renderStatusTitle(baselineObj)}
                            ${this.renderImplementationsInfo(baselineObj)}
                        </div>

                        <div>
                            <span class="open-icon" aria-hidden="true">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="11"
                                    height="7"
                                    viewBox="0 0 11 7"
                                    fill="none"
                                >
                                    <path
                                        d="M5.5 6.45356L0.25 1.20356L1.19063 0.262939L5.5 4.59419L9.80937 0.284814L10.75 1.22544L5.5 6.45356Z"
                                        fill="currentColor"
                                    />
                                </svg>
                            </span>
                        </div>
                    </summary>
                    ${this.renderDescription(baselineObj)}
                </details>
            </div>
        `;
    }

    renderLoading() {
        const mainClass = `doka-baseline loading${
            this.showName === 'true' ? ' with-name' : ''
        }`;

        return html`
            <div class=${mainClass} aria-busy="true" aria-live="polite">
                <div class="loading-row">
                    <span class="loading-indicator" aria-hidden="true"></span>
                    <span>${getLoadingMessage()}</span>
                </div>
            </div>
        `;
    }

    render() {
        if (!this.groupId) {
            if (!this.statusInfo || !this.versionsInfo) {
                return null;
            }
            const baselineObj = parseBaselineObject({
                status: this.statusInfo,
                versions: this.versionsInfo,
                date: this.dateInfo,
            });
            return this.renderBaseline(baselineObj);
        }

        return this.fetchData.render({
            pending: () => this.renderLoading(),
            complete: responseData => {
                const baselineObj = transformToBaselineObject(responseData);

                return this.renderBaseline(baselineObj);
            },
            error: () => {
                const emptyBaselineObj = transformToBaselineObject();
                return this.renderBaseline(emptyBaselineObj);
            },
        });
    }
}
