import {devices, natSortDevices} from './devices';
import {watch} from 'vue';

export function useFilter(filters, devicesFiltered) {
    watch(
        filters,
        () => {
            if (!filters.value) {
                devicesFiltered.value = devices;
                return;
            }

            const {exposes, vendors, search} = filters.value;
            const searchText = typeof search === 'string' ? search.slice(0, 100).toLocaleLowerCase() : '';

            const res = devices.filter((dev) => {
                if (exposes && !exposes.every((exp) => dev.exposes.includes(exp))) {
                    return false;
                }
                if (vendors && !vendors.includes(dev.vendor)) {
                    return false;
                }
                if (searchText && !['model', 'vendor', 'description'].some((k) => String(dev[k]).toLocaleLowerCase().includes(searchText))) {
                    return false;
                }
                return true;
            });

            // Change ref-value after sorting to trigger watcher as late as possible
            devicesFiltered.value = natSortDevices(res);
        },
        {immediate: true},
    );
}
