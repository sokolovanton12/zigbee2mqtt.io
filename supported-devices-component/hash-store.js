export default {
    arrayKeys: [],

    parseHash() {
        const decode = (value) => {
            try {
                return decodeURIComponent(value);
            } catch {
                return null;
            }
        };

        const entries = location.hash
            .substr(1)
            .split('&')
            .map((pair) => {
                const separator = pair.indexOf('=');
                if (separator <= 0) return null;

                const k = pair.slice(0, separator);
                const rawValue = pair.slice(separator + 1);
                if (rawValue.length > 1000) return null;

                if (this.arrayKeys.includes(k)) {
                    const values = rawValue.split(',').map(decode);
                    return values.includes(null) ? null : [k, values];
                } else {
                    const value = decode(rawValue);
                    return value === null ? null : [k, value];
                }
            })
            .filter((entry) => entry !== null)
            .filter(([k, v]) => k.length > 0 && v.length > 0);
        return Object.fromEntries(entries);
    },

    updateHash(obj) {
        const hashObj = this.parseHash();
        Object.entries(obj).forEach(([k, v]) => {
            hashObj[k] = v;
        });
        let hash = '#';
        Object.entries(hashObj).forEach(([k, v]) => {
            if (v === undefined || v === null || v === '') return;
            if (this.arrayKeys.includes(k)) {
                const vals = v.map((val) => encodeURIComponent(val)).join(',');
                hash += `${k}=${vals}&`;
            } else {
                hash += `${k}=${encodeURIComponent(v)}&`;
            }
        });
        location.hash = hash.substr(0, hash.length - 1);
    },
};
