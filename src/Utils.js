import {
    statusTypes,
    implementationTypes,
    implementationStatusTypes,
    browserNameList,
} from './Types';
import { messages } from './locales/ru/Messages.ru';

const DEFAULT = {
    implementation: implementationTypes.NOT_SUPPORTED,
};

const VALID_STATUS_TYPES = [
    statusTypes.LIMITED,
    statusTypes.NEWLY,
    statusTypes.WIDELY,
    statusTypes.NO_DATA,
];

const getBrowserImplementationList = (
    implementations,
    defaultData = DEFAULT.implementation,
) => {
    return browserNameList.map(browserName => ({
        id: browserName,
        data: implementations?.[browserName] ?? defaultData,
    }));
};

const isValidVersion = versionStr => {
    if (typeof versionStr !== 'string') {
        return false;
    }
    const trimStr = versionStr.trim();

    if (trimStr === '' || trimStr === '0') {
        return false;
    }
    return true;
};

const getImplementations = versions => {
    return browserNameList.reduce((acc, browserName) => {
        const version = versions[browserName];
        if (isValidVersion(version)) {
            acc[browserName] = {
                status: implementationStatusTypes.YES,
                version,
            };
        }
        return acc;
    }, {});
};

const parseObjFromStr = (str = '') => {
    try {
        return JSON.parse(str);
    } catch (err) {
        return {};
    }
};

const EMPTY_BASELINE_OBJ = {
    name: messages.unknownName,
    badge: messages.no_data.badge,
    supportStatus: statusTypes.NO_DATA,
    implementations: getBrowserImplementationList(
        null,
        implementationTypes.UNKNOWN,
    ),
    specification: null,
};

const LOADING_BASELINE_OBJ = {
    name: '',
    badge: messages.loading.badge,
    loading: true,
};

const getStatusType = (supportStatus = statusTypes.NO_DATA) =>
    VALID_STATUS_TYPES.includes(supportStatus)
        ? supportStatus
        : statusTypes.NO_DATA;

const getStatusMessages = supportStatus => {
    const type = getStatusType(supportStatus);
    return messages[type];
};

const getAriaLabel = obj => {
    const { badge, supportStatus, implementations, dates, loading, showYear } =
        obj;

    const labelPar1 = [badge, showYear && dates?.year]
        .filter(Boolean)
        .join(' ');

    if (loading) {
        return labelPar1;
    }

    const statuses = implementations.map(browser => browser.data.status);

    if (supportStatus === statusTypes.NO_DATA) {
        statuses.fill(implementationStatusTypes.UNKNOWN);
    }

    const labelPart2 = implementations
        .map((browser, index) => {
            const { id, data } = browser;
            const version = data?.version;
            const hasVersion =
                version && statuses[index] === implementationStatusTypes.YES;
            const versionStr = hasVersion
                ? `, ${messages.fromVersion} ${version}`
                : '';
            return `${messages.supported[id]}: ${messages.supportedStatus[statuses[index]]}${versionStr}.`;
        })
        .join(' ');

    return `${labelPar1 ? `${labelPar1}. ` : ''}${labelPart2}`;
};

const getDescription = obj => {
    const { supportStatus, dates = {}, id, specification, loading } = obj;

    if (loading) return {};

    const { fullDate } = dates;
    const { description } = getStatusMessages(supportStatus);
    const shouldAddLink = id && supportStatus !== statusTypes.NO_DATA;

    const result = {
        text: `${description}${fullDate ? ` ${messages.date} ${fullDate}` : '.'}`,
        ...(shouldAddLink && {
            featureLink: `https://web-platform-dx.github.io/web-features-explorer/features/${id}/`,
            featureLinkText: messages.featureLinkText,
        }),
        ...(specification?.links && {
            specLinks: specification.links.map(item => item.link),
            specLinkText: messages.specLinkText,
        }),
    };

    return result;
};

const getBaselineDates = baseline => {
    const { low_date: lowDateStr, high_date: highDateStr, date } = baseline;

    if (!lowDateStr && !highDateStr && !date) {
        return {
            fullDate: '',
            year: '',
        };
    }

    const dateStr = highDateStr ?? lowDateStr ?? date;

    const year = dateStr ? dateStr.split('-')[0] : '';
    const fullDate = dateStr
        ? new Intl.DateTimeFormat('ru-RU', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              timeZone: 'UTC',
          }).format(new Date(dateStr))
        : '';

    return {
        fullDate,
        year,
    };
};

const getEmptyBaselineObject = sourceData => {
    const data = {
        ...EMPTY_BASELINE_OBJ,
        ...(sourceData?.loading && { ...LOADING_BASELINE_OBJ }),
        ...(sourceData?.feature_id && { name: sourceData.feature_id }),
    };

    return {
        ...data,
        description: getDescription(data),
        ariaLabel: getAriaLabel(data),
    };
};

export const transformToBaselineObject = responseData => {
    if (!responseData || !responseData.baseline) {
        return getEmptyBaselineObject(responseData);
    }

    const {
        name,
        baseline,
        browser_implementations: implementations = {},
        feature_id: id,
        spec: specification = null,
    } = responseData;

    const supportStatus = getStatusType(baseline.status);

    const hasBaseSupport =
        supportStatus === statusTypes.NEWLY ||
        supportStatus === statusTypes.WIDELY;

    const { badge } = getStatusMessages(supportStatus);
    const dates = getBaselineDates(baseline);

    const data = {
        name,
        badge,
        id,
        supportStatus,
        implementations: getBrowserImplementationList(
            implementations,
            hasBaseSupport
                ? implementationTypes.UNKNOWN
                : implementationTypes.NOT_SUPPORTED,
        ),
        dates,
        showYear: supportStatus === statusTypes.NEWLY && dates.year !== '',
        specification,
    };

    return {
        ...data,
        description: getDescription(data),
        ariaLabel: getAriaLabel(data),
    };
};

export const parseBaselineObject = baselineData => {
    if (!baselineData?.status || !baselineData?.versions) {
        return getEmptyBaselineObject();
    }

    const { status, versions, date } = baselineData;

    const supportStatus = getStatusType(status);

    const { badge } = getStatusMessages(supportStatus);
    const hasBaseSupport =
        supportStatus === statusTypes.NEWLY ||
        supportStatus === statusTypes.WIDELY;
    const dates = getBaselineDates({
        date: hasBaseSupport ? date : '',
    });

    const parsedVersions = parseObjFromStr(versions);
    const implementations = getImplementations(parsedVersions);

    const data = {
        // name,
        badge,
        id: null,
        supportStatus,
        implementations: getBrowserImplementationList(
            implementations,
            hasBaseSupport
                ? implementationTypes.UNKNOWN
                : implementationTypes.NOT_SUPPORTED,
        ),
        dates,
        showYear: supportStatus === statusTypes.NEWLY && dates.year !== '',
        specification: null,
    };

    return {
        ...data,
        description: getDescription(data),
        ariaLabel: getAriaLabel(data),
    };
};

export const getLoadingMessage = () => messages.loading.description;
