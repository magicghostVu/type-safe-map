export default class HashMap<K, V> implements Map<K, V> {

    private readonly internalMap: Map<number, Array<Entry<K, V>>> = new Map();

    constructor(
        private readonly hashFunc: (k: K) => number,
        private readonly equalsFunc: (key1: K, key2: K) => boolean
    ) {
    }

    get size(): number {
        let acc = 0;
        for (const arr of this.internalMap.values()) {
            acc += arr.length;
        }
        return acc;
    }


    clear(): void {
        this.internalMap.clear();
    }

    delete(key: K): boolean {
        const hash = this.hashFunc(key);
        const bucket = this.internalMap.get(hash);
        if (bucket) {
            let found: Entry<K, V> | null = null;
            let indexToRemove: number = 0
            for (const e of bucket) {
                if (this.equalsFunc(key, e.key)) {
                    found = e;
                    break
                }
                indexToRemove++
            }
            if (found) {
                bucket.splice(indexToRemove, 1)
                if (bucket.length == 0) {
                    this.internalMap.delete(hash)
                }
                return true
            } else return false
        } else return false;
    }

    forEach(callbackfn: (value: V, key: K, map: Map<K, V>) => void, thisArg?: any): void {
        for (const bucket of this.internalMap.values()) {
            for (const e of bucket) {
                callbackfn(e.value, e.key, this)
            }
        }
    }

    get(key: K): V | undefined {
        const hash = this.hashFunc(key);
        const bucket = this.internalMap.get(hash);
        if (bucket) {
            let result: V | undefined = undefined;
            for (const e of bucket) {
                if (this.equalsFunc(key, e.key)) {
                    result = e.value
                    break
                }
            }
            return result;
        } else return undefined;
    }

    has(key: K): boolean {
        return this.get(key) !== undefined;
    }

    set(key: K, value: V): this {
        const hash = this.hashFunc(key);
        const bucket = this.internalMap.get(hash);
        if (bucket) {
            let targetEntry: Entry<K, V> | null = null;
            for (const e of bucket) {
                if (this.equalsFunc(key, e.key)) {
                    targetEntry = e;
                    break;
                }
            }
            if (targetEntry) {
                targetEntry.value = value;
            } else {
                bucket.push({key: key, value: value});
            }
        } else {
            const newBucket = [] as Array<Entry<K, V>>;
            newBucket.push({
                key: key, value: value
            });
            this.internalMap.set(hash, newBucket);
        }

        return this;
    }

    readonly [Symbol.toStringTag]: string = "TrueHashMap";

    [Symbol.iterator](): MapIterator<[K, V]> {
        return this.entries()
    }

    entries(): MapIterator<[K, V]> {
        const result = [] as Array<[K, V]>;
        for (const bucket of this.internalMap.values()) {
            for (const e of bucket) {
                result.push([e.key, e.value]);
            }
        }
        return result[Symbol.iterator]();
    }

    keys(): MapIterator<K> {
        const result = [] as Array<K>;
        for (const bucket of this.internalMap.values()) {
            for (const e of bucket) {
                result.push(e.key);
            }
        }
        return result[Symbol.iterator]();
    }

    values(): MapIterator<V> {
        const result = [] as Array<V>;
        for (const bucket of this.internalMap.values()) {
            for (const e of bucket) {
                result.push(e.value);
            }
        }
        return result[Symbol.iterator]();
    }

}

type Entry<K, V> = {
    key: K,
    value: V,
}