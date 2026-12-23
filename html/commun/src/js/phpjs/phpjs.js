(() => {
  // ../../workspace/dwf-libs-study/package/esm/php/_helpers/_phpTypes.js
  var entriesOfPhpAssoc = (value) => {
    return Object.entries(value);
  };
  function normalizeArrayKey(key2) {
    if (/^(0|-?[1-9]\d*)$/.test(key2)) {
      const numericKey = Number(key2);
      if (Number.isSafeInteger(numericKey)) {
        return numericKey;
      }
    }
    return key2;
  }
  function isPhpList(value) {
    return Array.isArray(value);
  }
  function isObjectLike(value) {
    return typeof value === "object" && value !== null;
  }
  function isPhpAssocObject(value) {
    return isObjectLike(value) && !isPhpList(value);
  }
  function isPhpScalar(value) {
    return typeof value === "string" || typeof value === "number" || typeof value === "boolean";
  }
  function isPhpCallable(value) {
    return typeof value === "function";
  }
  function isPhpCallableDescriptor(value) {
    if (typeof value === "string") {
      return true;
    }
    if (isPhpCallable(value)) {
      return true;
    }
    if (!Array.isArray(value) || value.length < 2) {
      return false;
    }
    const callableDescriptor = value[1];
    return typeof callableDescriptor === "string" || isPhpCallable(callableDescriptor);
  }
  function isPhpArrayObject(value) {
    return isObjectLike(value);
  }
  function toPhpArrayObject(value) {
    if (isPhpArrayObject(value)) {
      return value;
    }
    return {};
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_change_key_case.js
  function array_change_key_case(array, cs) {
    let result;
    if (Array.isArray(array)) {
      result = array;
    } else if (!array || typeof array !== "object") {
      result = false;
    } else {
      const caseFunction = cs === void 0 || cs === 0 || cs === "CASE_LOWER" ? "toLowerCase" : "toUpperCase";
      const source = toPhpArrayObject(array);
      const transformed = {};
      for (const [key2, value] of Object.entries(source)) {
        transformed[key2[caseFunction]()] = value;
      }
      result = transformed;
    }
    return result;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_chunk.js
  function array_chunk(input, size, preserveKeys) {
    if (size < 1) {
      return null;
    }
    const keepKeys = Boolean(preserveKeys);
    if (Array.isArray(input)) {
      if (keepKeys) {
        const chunks = [];
        for (const [i, value] of input.entries()) {
          const chunkIndex = Math.floor(i / size);
          if (!chunks[chunkIndex]) {
            chunks[chunkIndex] = {};
          }
          chunks[chunkIndex][String(i)] = value;
        }
        return chunks;
      } else {
        const chunks = [];
        for (const [i, value] of input.entries()) {
          const chunkIndex = Math.floor(i / size);
          if (!chunks[chunkIndex]) {
            chunks[chunkIndex] = [];
          }
          chunks[chunkIndex].push(value);
        }
        return chunks;
      }
    } else {
      const inputEntries = Object.entries(input);
      if (keepKeys) {
        const chunks = [];
        for (const [i, [key2, value]] of inputEntries.entries()) {
          const chunkIndex = Math.floor(i / size);
          if (!chunks[chunkIndex]) {
            chunks[chunkIndex] = {};
          }
          chunks[chunkIndex][key2] = value;
        }
        return chunks;
      } else {
        const chunks = [];
        for (const [i, [, value]] of inputEntries.entries()) {
          const chunkIndex = Math.floor(i / size);
          if (!chunks[chunkIndex]) {
            chunks[chunkIndex] = [];
          }
          chunks[chunkIndex].push(value);
        }
        return chunks;
      }
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_column.js
  function array_column(input, columnKey, indexKey) {
    if (input === null || typeof input !== "object") {
      return void 0;
    }
    const normalizedInput = Array.isArray(input) ? input : Object.values(toPhpArrayObject(input));
    const result = {};
    let fallbackIndex = 0;
    for (const rowValue of normalizedInput) {
      const row = toPhpArrayObject(rowValue);
      const indexCandidate = indexKey === null ? void 0 : row[String(indexKey)];
      const value = columnKey === null ? rowValue : row[String(columnKey)];
      if (indexCandidate !== void 0 && indexCandidate !== null) {
        result[String(indexCandidate)] = value;
      } else {
        result[String(fallbackIndex)] = value;
        fallbackIndex += 1;
      }
    }
    return result;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_combine.js
  function array_combine(keys, values) {
    const newArray = {};
    let i = 0;
    if (typeof keys !== "object") {
      return false;
    }
    if (typeof values !== "object") {
      return false;
    }
    if (typeof keys.length !== "number") {
      return false;
    }
    if (typeof values.length !== "number") {
      return false;
    }
    if (!keys.length) {
      return false;
    }
    if (keys.length !== values.length) {
      return false;
    }
    for (i = 0; i < keys.length; i++) {
      const value = values[i];
      if (typeof value === "undefined") {
        return false;
      }
      newArray[String(keys[i])] = value;
    }
    return newArray;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_count_values.js
  function array_count_values(array) {
    const tmpArr = {};
    const _countValue = function(target, value) {
      var _a;
      let normalized = "";
      if (typeof value === "number") {
        if (Math.floor(value) !== value) {
          return;
        }
        normalized = String(value);
      } else if (typeof value !== "string") {
        return;
      } else {
        normalized = value;
      }
      if (normalized in target && Object.hasOwn(target, normalized)) {
        target[normalized] = ((_a = target[normalized]) != null ? _a : 0) + 1;
      } else {
        target[normalized] = 1;
      }
    };
    if (!isObjectLike(array)) {
      return tmpArr;
    }
    const source = toPhpArrayObject(array);
    for (const value of Object.values(source)) {
      _countValue(tmpArr, value);
    }
    return tmpArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_diff.js
  function array_diff(arr1, ...arrays) {
    const retArr = {};
    if (arrays.length < 1) {
      return retArr;
    }
    const arr1Object = toPhpArrayObject(arr1);
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1Object)) {
      for (const nextArray of arrays) {
        const arr = toPhpArrayObject(nextArray);
        for (const [, value] of entriesOfPhpAssoc(arr)) {
          if (value === arr1Value) {
            continue arr1keys;
          }
        }
      }
      retArr[k1] = arr1Value;
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_diff_assoc.js
  function array_diff_assoc(arr1, ...arrays) {
    const retArr = {};
    if (arrays.length < 1) {
      return retArr;
    }
    const arr1Object = toPhpArrayObject(arr1);
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1Object)) {
      for (const nextArray of arrays) {
        const arr = toPhpArrayObject(nextArray);
        for (const [k, value] of entriesOfPhpAssoc(arr)) {
          if (value === arr1Value && k === k1) {
            continue arr1keys;
          }
        }
      }
      retArr[k1] = arr1Value;
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_diff_key.js
  function array_diff_key(arr1, ...arrays) {
    const retArr = {};
    if (arrays.length < 1) {
      return retArr;
    }
    const arr1Object = toPhpArrayObject(arr1);
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1Object)) {
      for (const nextArray of arrays) {
        const arr = toPhpArrayObject(nextArray);
        for (const [k] of entriesOfPhpAssoc(arr)) {
          if (k === k1) {
            continue arr1keys;
          }
        }
      }
      retArr[k1] = arr1Value;
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/_helpers/_phpRuntimeState.js
  var isIniBag = (value) => isPhpAssocObject(value);
  var isLocaleBag = (value) => isPhpAssocObject(value);
  var isLocaleCategoryBag = (value) => isPhpAssocObject(value);
  var globalContext = typeof window === "object" && window !== null ? window : typeof global === "object" && global !== null ? global : {};
  var ensurePhpRuntimeObject = () => {
    let locutus = globalContext.$locutus;
    if (typeof locutus !== "object" || locutus === null) {
      locutus = {};
      globalContext.$locutus = locutus;
    }
    let php = locutus.php;
    if (typeof php !== "object" || php === null) {
      php = {};
      locutus.php = php;
    }
    return php;
  };
  function ensurePhpRuntimeState() {
    const php = ensurePhpRuntimeObject();
    const iniValue = php.ini;
    const localesValue = php.locales;
    const localeCategoriesValue = php.localeCategories;
    const pointersValue = php.pointers;
    const ini = isIniBag(iniValue) ? iniValue : {};
    const locales = isLocaleBag(localesValue) ? localesValue : {};
    const localeCategories = isLocaleCategoryBag(localeCategoriesValue) ? localeCategoriesValue : {};
    const pointers = Array.isArray(pointersValue) ? pointersValue : [];
    if (iniValue !== ini) {
      php.ini = ini;
    }
    if (localesValue !== locales) {
      php.locales = locales;
    }
    if (localeCategoriesValue !== localeCategories) {
      php.localeCategories = localeCategories;
    }
    if (pointersValue !== pointers) {
      php.pointers = pointers;
    }
    const localeDefaultValue = php.locale_default;
    const localeDefault = typeof localeDefaultValue === "string" ? localeDefaultValue : void 0;
    return {
      ini,
      locales,
      localeCategories,
      pointers,
      locale_default: localeDefault
    };
  }
  function setPhpLocaleDefault(localeDefault) {
    const php = ensurePhpRuntimeObject();
    php.locale_default = localeDefault;
  }
  function getPhpRuntimeEntry(key2) {
    const php = ensurePhpRuntimeObject();
    const value = php[key2];
    return typeof value === "undefined" ? void 0 : value;
  }
  function setPhpRuntimeEntry(key2, value) {
    const php = ensurePhpRuntimeObject();
    php[key2] = value;
  }
  function getPhpRuntimeNumber(key2, fallback) {
    const value = getPhpRuntimeEntry(key2);
    return typeof value === "number" ? value : fallback;
  }
  function getPhpRuntimeBoolean(key2, fallback) {
    const value = getPhpRuntimeEntry(key2);
    return typeof value === "boolean" ? value : fallback;
  }
  function getPhpRuntimeString(key2, fallback) {
    const value = getPhpRuntimeEntry(key2);
    return typeof value === "string" ? value : fallback;
  }
  function getPhpGlobalEntry(key2) {
    const value = globalContext[key2];
    return typeof value === "undefined" ? void 0 : value;
  }
  function setPhpGlobalEntry(key2, value) {
    globalContext[key2] = value;
  }
  function getPhpGlobalScope() {
    return globalContext;
  }
  function getPhpGlobalCallable(key2) {
    const value = getPhpGlobalEntry(key2);
    return isPhpCallable(value) ? value : void 0;
  }
  function getPhpObjectEntry(value, key2) {
    if (typeof value !== "object" && typeof value !== "function" || value === null) {
      return void 0;
    }
    let current2 = value;
    while (current2) {
      const descriptor = Object.getOwnPropertyDescriptor(current2, key2);
      if (descriptor) {
        if (typeof descriptor.get === "function") {
          const getterValue = descriptor.get.call(value);
          return typeof getterValue === "undefined" ? void 0 : getterValue;
        }
        const directValue = descriptor.value;
        return typeof directValue === "undefined" ? void 0 : directValue;
      }
      current2 = Object.getPrototypeOf(current2);
    }
    return void 0;
  }
  function setPhpObjectEntry(value, key2, entry) {
    var _a, _b;
    if (typeof value !== "object" && typeof value !== "function" || value === null) {
      return false;
    }
    const container = value;
    let current2 = container;
    while (current2) {
      const descriptor = Object.getOwnPropertyDescriptor(current2, key2);
      if (descriptor) {
        if (typeof descriptor.set === "function") {
          descriptor.set.call(container, entry);
          return true;
        }
        if (descriptor.writable) {
          Object.defineProperty(container, key2, {
            configurable: (_a = descriptor.configurable) != null ? _a : true,
            enumerable: (_b = descriptor.enumerable) != null ? _b : true,
            value: entry,
            writable: true
          });
          return true;
        }
        return false;
      }
      current2 = Object.getPrototypeOf(current2);
    }
    Object.defineProperty(container, key2, {
      configurable: true,
      enumerable: true,
      value: entry,
      writable: true
    });
    return true;
  }
  function getPhpLocaleEntry(category) {
    const runtime = ensurePhpRuntimeState();
    const localeName = runtime.localeCategories[category];
    if (typeof localeName !== "string") {
      return void 0;
    }
    const localeEntry = runtime.locales[localeName];
    return isPhpAssocObject(localeEntry) ? localeEntry : void 0;
  }
  function getPhpLocaleGroup(category, groupKey) {
    const localeEntry = getPhpLocaleEntry(category);
    if (!localeEntry) {
      return void 0;
    }
    const group = localeEntry[groupKey];
    return isPhpAssocObject(group) ? group : void 0;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/_helpers/_callbackResolver.js
  function resolvePhpCallable(callback, options) {
    if (isPhpCallable(callback)) {
      return { fn: callback, scope: null };
    }
    if (typeof callback === "string") {
      const candidate = getPhpGlobalEntry(callback);
      if (isPhpCallable(candidate)) {
        return { fn: candidate, scope: null };
      }
      throw new Error(options.invalidMessage);
    }
    if (Array.isArray(callback) && callback.length >= 2) {
      const scopeDescriptor = callback[0];
      const callableDescriptor = callback[1];
      let scope;
      if (typeof scopeDescriptor === "string") {
        scope = getPhpGlobalEntry(scopeDescriptor);
        if (typeof scope === "undefined" && options.missingScopeMessage) {
          throw new Error(options.missingScopeMessage(scopeDescriptor));
        }
      } else {
        scope = scopeDescriptor;
      }
      if (isPhpCallable(callableDescriptor)) {
        return { fn: callableDescriptor, scope };
      }
      if (typeof callableDescriptor === "string" && (isObjectLike(scope) || typeof scope === "function")) {
        const candidate = getPhpObjectEntry(scope, callableDescriptor);
        if (isPhpCallable(candidate)) {
          return { fn: candidate, scope };
        }
      }
    }
    throw new Error(options.invalidMessage);
  }
  function resolveNumericComparator(callback, invalidMessage) {
    const resolved = resolvePhpCallable(callback, { invalidMessage });
    return (left, right) => Number(resolved.fn.apply(resolved.scope, [left, right]));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_diff_uassoc.js
  function array_diff_uassoc(arr1, ...arraysAndCallback) {
    const retArr = {};
    const callback = arraysAndCallback.at(-1);
    if (typeof callback === "undefined" || !isPhpCallableDescriptor(callback)) {
      throw new Error("array_diff_uassoc(): Invalid callback");
    }
    const arrays = arraysAndCallback.slice(0, -1).map((value) => toPhpArrayObject(value));
    const keyComparator = resolveNumericComparator(callback, "array_diff_uassoc(): Invalid callback");
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1)) {
      for (const arr of arrays) {
        for (const [k, arrValue] of entriesOfPhpAssoc(arr)) {
          if (arrValue === arr1Value && keyComparator(k, k1) === 0) {
            continue arr1keys;
          }
        }
      }
      retArr[k1] = arr1Value;
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_diff_ukey.js
  function array_diff_ukey(arr1, ...arraysAndCallback) {
    const retArr = {};
    const callback = arraysAndCallback.at(-1);
    if (typeof callback === "undefined" || !isPhpCallableDescriptor(callback)) {
      throw new Error("array_diff_ukey(): Invalid callback");
    }
    const arrays = arraysAndCallback.slice(0, -1).map((value) => toPhpArrayObject(value));
    const keyComparator = resolveNumericComparator(callback, "array_diff_ukey(): Invalid callback");
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1)) {
      for (const arr of arrays) {
        for (const [k] of entriesOfPhpAssoc(arr)) {
          if (keyComparator(k, k1) === 0) {
            continue arr1keys;
          }
        }
      }
      retArr[k1] = arr1Value;
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_fill.js
  function array_fill(startIndex, num, mixedVal) {
    const tmpArr = {};
    if (!isNaN(startIndex) && !isNaN(num)) {
      for (let key2 = 0; key2 < num; key2++) {
        tmpArr[String(key2 + startIndex)] = mixedVal;
      }
    }
    return tmpArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_fill_keys.js
  function array_fill_keys(keys, value) {
    const retObj = {};
    const keyedValues = toPhpArrayObject(keys);
    for (const keyedValue of Object.values(keyedValues)) {
      retObj[String(keyedValue)] = value;
    }
    return retObj;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_filter.js
  function array_filter(arr, func) {
    const callback = func || ((v) => v);
    if (Array.isArray(arr)) {
      const filtered2 = [];
      for (const [key2, value] of Object.entries(arr)) {
        const numericKey = Number(key2);
        if (Reflect.apply(callback, void 0, [value, numericKey])) {
          filtered2[numericKey] = value;
        }
      }
      return filtered2;
    }
    const filtered = {};
    for (const [key2, value] of Object.entries(arr)) {
      if (Reflect.apply(callback, void 0, [value, key2])) {
        filtered[key2] = value;
      }
    }
    return filtered;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_flip.js
  function array_flip(trans) {
    const tmpArr = {};
    const values = toPhpArrayObject(trans);
    for (const [key2, value] of Object.entries(values)) {
      tmpArr[String(value)] = key2;
    }
    return tmpArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_intersect.js
  function array_intersect(arr1, ...arrays) {
    const retArr = {};
    if (arrays.length < 1) {
      return retArr;
    }
    const arr1Object = toPhpArrayObject(arr1);
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1Object)) {
      for (const nextArray of arrays) {
        const arr = toPhpArrayObject(nextArray);
        let found = false;
        for (const [, value] of entriesOfPhpAssoc(arr)) {
          if (value === arr1Value) {
            found = true;
            break;
          }
        }
        if (!found) {
          continue arr1keys;
        }
      }
      retArr[k1] = arr1Value;
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_intersect_assoc.js
  function array_intersect_assoc(arr1, ...arrays) {
    const retArr = {};
    if (arrays.length < 1) {
      return retArr;
    }
    const arr1Object = toPhpArrayObject(arr1);
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1Object)) {
      for (const nextArray of arrays) {
        const arr = toPhpArrayObject(nextArray);
        if (arr[k1] !== arr1Value) {
          continue arr1keys;
        }
      }
      retArr[k1] = arr1Value;
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_intersect_key.js
  function array_intersect_key(arr1, ...arrays) {
    const retArr = {};
    if (arrays.length < 1) {
      return retArr;
    }
    const arr1Object = toPhpArrayObject(arr1);
    const keySets = arrays.map((nextArray) => new Set(Object.keys(toPhpArrayObject(nextArray))));
    for (const [k1, arr1Value] of Object.entries(arr1Object)) {
      if (keySets.every((keys) => keys.has(k1))) {
        retArr[k1] = arr1Value;
      }
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_intersect_uassoc.js
  function array_intersect_uassoc(arr1, ...arraysAndCallback) {
    const retArr = {};
    const callback = arraysAndCallback.at(-1);
    if (typeof callback === "undefined" || !isPhpCallableDescriptor(callback)) {
      throw new Error("array_intersect_uassoc(): Invalid callback");
    }
    const arrays = arraysAndCallback.slice(0, -1).map((value) => toPhpArrayObject(value));
    const lastArrayIndex = arrays.length - 1;
    const keyComparator = resolveNumericComparator(callback, "array_intersect_uassoc(): Invalid callback");
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1)) {
      arrs: for (const [i, arr] of arrays.entries()) {
        for (const [k, arrValue] of entriesOfPhpAssoc(arr)) {
          if (arrValue === arr1Value && keyComparator(k, k1) === 0) {
            if (i === lastArrayIndex) {
              retArr[k1] = arr1Value;
            }
            continue arrs;
          }
        }
        continue arr1keys;
      }
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_intersect_ukey.js
  function array_intersect_ukey(arr1, ...arraysAndCallback) {
    const retArr = {};
    const callback = arraysAndCallback.at(-1);
    if (typeof callback === "undefined" || !isPhpCallableDescriptor(callback)) {
      throw new Error("array_intersect_ukey(): Invalid callback");
    }
    const arrays = arraysAndCallback.slice(0, -1).map((value) => toPhpArrayObject(value));
    const lastArrayIndex = arrays.length - 1;
    const keyComparator = resolveNumericComparator(callback, "array_intersect_ukey(): Invalid callback");
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1)) {
      arrs: for (const [i, arr] of arrays.entries()) {
        for (const [k] of entriesOfPhpAssoc(arr)) {
          if (keyComparator(k, k1) === 0) {
            if (i === lastArrayIndex) {
              retArr[k1] = arr1Value;
            }
            continue arrs;
          }
        }
        continue arr1keys;
      }
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_is_list.js
  function array_is_list(input) {
    var _a;
    const keys = Object.keys(input);
    for (let i = 0; i < keys.length; i++) {
      if (normalizeArrayKey((_a = keys[i]) != null ? _a : "") !== i) {
        return false;
      }
    }
    return true;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_key_exists.js
  function array_key_exists(key2, search) {
    return String(key2) in search;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_key_first.js
  function array_key_first(input) {
    const [firstKey] = Object.keys(input);
    return typeof firstKey === "string" ? normalizeArrayKey(firstKey) : null;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_key_last.js
  function array_key_last(input) {
    const keys = Object.keys(input);
    const lastKey = keys.at(-1);
    return typeof lastKey === "string" ? normalizeArrayKey(lastKey) : null;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_keys.js
  function array_keys(input, searchValue, argStrict) {
    const search = typeof searchValue !== "undefined";
    const tmpArr = [];
    const strict = !!argStrict;
    let include = true;
    for (const [key2, value] of Object.entries(input)) {
      include = true;
      if (search) {
        if (strict && value !== searchValue) {
          include = false;
        } else if (value !== searchValue) {
          include = false;
        }
      }
      if (include) {
        tmpArr.push(normalizeArrayKey(key2));
      }
    }
    return tmpArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_map.js
  function array_map(callback, ...inputArrays) {
    var _a, _b, _c, _d;
    const argc = inputArrays.length + 1;
    const itemCount = (_b = (_a = inputArrays[0]) == null ? void 0 : _a.length) != null ? _b : 0;
    const resolved = callback === null || typeof callback === "undefined" ? null : resolvePhpCallable(callback, {
      invalidMessage: "array_map(): Invalid callback",
      missingScopeMessage: (scopeName) => "Object not found: " + scopeName
    });
    if (resolved) {
      const mapped2 = [];
      for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
        const args = [];
        for (let arrayIndex = 0; arrayIndex < argc - 1; arrayIndex++) {
          args.push((_c = inputArrays[arrayIndex]) == null ? void 0 : _c[itemIndex]);
        }
        mapped2[itemIndex] = resolved.fn.apply(resolved.scope, args);
      }
      return mapped2;
    }
    const mapped = [];
    for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
      const args = [];
      for (let arrayIndex = 0; arrayIndex < argc - 1; arrayIndex++) {
        args.push((_d = inputArrays[arrayIndex]) == null ? void 0 : _d[itemIndex]);
      }
      mapped[itemIndex] = args;
    }
    return mapped;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_merge.js
  function array_merge(...args) {
    const retObj = {};
    let retArr = true;
    for (const arg of args) {
      if (!Array.isArray(arg)) {
        retArr = false;
        break;
      }
    }
    if (retArr) {
      let merged = [];
      for (const arg of args) {
        if (Array.isArray(arg)) {
          merged = merged.concat(arg);
        }
      }
      return merged;
    }
    for (let ct = 0, i = 0; i < args.length; i++) {
      const arg = args[i];
      if (typeof arg === "undefined") {
        continue;
      }
      if (Array.isArray(arg)) {
        for (let j = 0, argil = arg.length; j < argil; j++) {
          const value = arg[j];
          if (typeof value !== "undefined") {
            retObj[ct++] = value;
          }
        }
      } else {
        for (const [k, value] of Object.entries(arg)) {
          if (typeof value === "undefined") {
            continue;
          }
          if (parseInt(k, 10) + "" === k) {
            retObj[ct++] = value;
          } else {
            retObj[k] = value;
          }
        }
      }
    }
    return retObj;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_merge_recursive.js
  function mergeInto(result, source) {
    let numericIdx = Object.keys(result).filter((key2) => parseInt(key2, 10) + "" === key2 + "").length;
    const isNumericKey = function(key2) {
      return parseInt(key2, 10) + "" === key2 + "";
    };
    const isPlainObject = function(val) {
      return isObjectLike(val) && !Array.isArray(val);
    };
    for (const [key2, sourceValue] of Object.entries(source)) {
      if (isNumericKey(key2)) {
        result[numericIdx++] = sourceValue;
      } else if (key2 in result) {
        const resultValue = result[key2];
        if (isPlainObject(resultValue) && isPlainObject(sourceValue)) {
          result[key2] = array_merge_recursive(resultValue, sourceValue);
        } else if (Array.isArray(resultValue)) {
          resultValue.push(sourceValue);
        } else {
          result[key2] = [resultValue, sourceValue];
        }
      } else {
        result[key2] = sourceValue;
      }
    }
  }
  function array_merge_recursive(...arrays) {
    if (arrays.length === 0) {
      return {};
    }
    const result = {};
    for (const array of arrays) {
      mergeInto(result, array);
    }
    return result;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_multisort.js
  var flags = {
    SORT_REGULAR: 16,
    SORT_NUMERIC: 17,
    SORT_STRING: 18,
    SORT_ASC: 32,
    SORT_DESC: 40
  };
  var isSortableObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  var isSortFlag = (value) => typeof value === "string" && value in flags;
  var isComparablePrimitive = (value) => typeof value === "string" || typeof value === "number" || typeof value === "bigint" || typeof value === "boolean" || value instanceof Date;
  var copyBackToObject = (target, values, keys) => {
    for (const key2 in target) {
      if (Object.hasOwn(target, key2)) {
        delete target[key2];
      }
    }
    for (let index = 0; index < values.length; index++) {
      const key2 = keys[index];
      if (key2 === void 0) {
        continue;
      }
      target[key2] = values[index];
    }
  };
  var compareRegular = (leftValue, rightValue) => {
    if (leftValue === rightValue) {
      return 0;
    }
    if (leftValue === null || leftValue === void 0) {
      return -1;
    }
    if (rightValue === null || rightValue === void 0) {
      return 1;
    }
    if (isComparablePrimitive(leftValue) && isComparablePrimitive(rightValue)) {
      return leftValue > rightValue ? 1 : -1;
    }
    const left = String(leftValue);
    const right = String(rightValue);
    return left > right ? 1 : left < right ? -1 : 0;
  };
  function array_multisort(arr, ...rest) {
    var _a, _b, _c, _d, _e, _f, _g2, _h;
    let i = 0;
    let j = 0;
    let l = 0;
    let sal = 0;
    let vkey = "";
    let elIndex = 0;
    let zlast;
    const sortFlag = [0];
    const thingsToSort = [];
    let nLastSort = [];
    let lastSort = [];
    const args = [arr, ...rest];
    const sortDuplicator = function() {
      var _a2;
      return (_a2 = nLastSort.shift()) != null ? _a2 : 0;
    };
    const sortFunctions = [
      [
        function(a, b) {
          const result = compareRegular(a, b);
          lastSort.push(result);
          return result;
        },
        function(a, b) {
          const result = compareRegular(b, a);
          lastSort.push(result);
          return result;
        }
      ],
      [
        function(a, b) {
          const result = Number(a) - Number(b);
          lastSort.push(result);
          return result;
        },
        function(a, b) {
          const result = Number(b) - Number(a);
          lastSort.push(result);
          return result;
        }
      ],
      [
        function(a, b) {
          const left = String(a);
          const right = String(b);
          const result = left > right ? 1 : left < right ? -1 : 0;
          lastSort.push(result);
          return result;
        },
        function(a, b) {
          const left = String(b);
          const right = String(a);
          const result = left > right ? 1 : left < right ? -1 : 0;
          lastSort.push(result);
          return result;
        }
      ]
    ];
    const sortArrs = [[]];
    const sortKeys = [[]];
    if (Array.isArray(arr)) {
      sortArrs[0] = arr;
    } else if (isSortableObject(arr)) {
      const firstSortKeys = sortKeys[0];
      const firstSortValues = sortArrs[0];
      if (!firstSortKeys || !firstSortValues) {
        return false;
      }
      for (const key2 in arr) {
        if (Object.hasOwn(arr, key2)) {
          firstSortKeys.push(key2);
          firstSortValues.push(arr[key2]);
        }
      }
    } else {
      return false;
    }
    const primarySortArray = sortArrs[0];
    if (!primarySortArray) {
      return false;
    }
    const arrMainLength = primarySortArray.length;
    let sortComponents = [0, arrMainLength];
    const argl = args.length;
    for (j = 1; j < argl; j++) {
      const arg = args[j];
      if (Array.isArray(arg)) {
        sortArrs[j] = arg;
        sortFlag[j] = 0;
        if (arg.length !== arrMainLength) {
          return false;
        }
      } else if (isSortableObject(arg)) {
        const currentSortKeys = sortKeys[j] = [];
        const currentSortValues = sortArrs[j] = [];
        sortFlag[j] = 0;
        for (const key2 in arg) {
          if (Object.hasOwn(arg, key2)) {
            currentSortKeys.push(key2);
            currentSortValues.push(arg[key2]);
          }
        }
        if (currentSortValues.length !== arrMainLength) {
          return false;
        }
      } else if (typeof arg === "string") {
        if (!isSortFlag(arg)) {
          return false;
        }
        const lFlag = (_a = sortFlag.pop()) != null ? _a : 0;
        if ((flags[arg] >>> 4 & lFlag >>> 4) > 0) {
          return false;
        }
        sortFlag.push(lFlag + flags[arg]);
      } else {
        return false;
      }
    }
    for (i = 0; i !== arrMainLength; i++) {
      thingsToSort.push(true);
    }
    for (const iKey in sortArrs) {
      if (Object.hasOwn(sortArrs, iKey)) {
        const iNum = Number(iKey);
        const lastSorts = [];
        let tmpArray = [];
        elIndex = 0;
        nLastSort = [];
        lastSort = [];
        const currentSortArr = sortArrs[iNum];
        if (!currentSortArr) {
          continue;
        }
        if (sortComponents.length === 0) {
          const arg2 = args[iNum];
          if (Array.isArray(arg2)) {
            args[iNum] = currentSortArr;
          } else if (isSortableObject(arg2)) {
            const currentSortKeySet = (_b = sortKeys[iNum]) != null ? _b : [];
            sal = currentSortArr.length;
            for (j = 0, vkey = ""; j < sal; j++) {
              vkey = (_c = currentSortKeySet[j]) != null ? _c : "";
              if (vkey !== "") {
                arg2[vkey] = currentSortArr[j];
              }
            }
          }
          sortArrs.splice(iNum, 1);
          sortKeys.splice(iNum, 1);
          continue;
        }
        const currentSortFlag = (_d = sortFlag[iNum]) != null ? _d : 0;
        const functionGroup = sortFunctions[currentSortFlag & 3];
        if (!functionGroup) {
          return false;
        }
        let sFunction = (_e = functionGroup[(currentSortFlag & 8) > 0 ? 1 : 0]) != null ? _e : functionGroup[0];
        for (l = 0; l !== sortComponents.length; l += 2) {
          const componentStart = sortComponents[l];
          const componentEnd = sortComponents[l + 1];
          if (componentStart === void 0 || componentEnd === void 0) {
            continue;
          }
          tmpArray = currentSortArr.slice(componentStart, componentEnd + 1);
          tmpArray.sort(sFunction);
          lastSorts[l] = [...lastSort];
          elIndex = componentStart;
          for (const value of tmpArray) {
            currentSortArr[elIndex] = value;
            elIndex++;
          }
        }
        sFunction = sortDuplicator;
        for (const jKey in sortArrs) {
          if (Object.hasOwn(sortArrs, jKey)) {
            const jNum = Number(jKey);
            const targetSortArr = sortArrs[jNum];
            if (!targetSortArr || targetSortArr === currentSortArr) {
              continue;
            }
            for (l = 0; l !== sortComponents.length; l += 2) {
              const componentStart = sortComponents[l];
              const componentEnd = sortComponents[l + 1];
              if (componentStart === void 0 || componentEnd === void 0) {
                continue;
              }
              tmpArray = targetSortArr.slice(componentStart, componentEnd + 1);
              nLastSort = [...(_f = lastSorts[l]) != null ? _f : []];
              tmpArray.sort(sFunction);
              elIndex = componentStart;
              for (const value of tmpArray) {
                targetSortArr[elIndex] = value;
                elIndex++;
              }
            }
          }
        }
        for (const jKey in sortKeys) {
          if (Object.hasOwn(sortKeys, jKey)) {
            const jNum = Number(jKey);
            const targetSortKeys = sortKeys[jNum];
            if (!targetSortKeys) {
              continue;
            }
            for (l = 0; l !== sortComponents.length; l += 2) {
              const componentStart = sortComponents[l];
              const componentEnd = sortComponents[l + 1];
              if (componentStart === void 0 || componentEnd === void 0) {
                continue;
              }
              tmpArray = targetSortKeys.slice(componentStart, componentEnd + 1);
              nLastSort = [...(_g2 = lastSorts[l]) != null ? _g2 : []];
              tmpArray.sort(sFunction);
              elIndex = componentStart;
              for (const value of tmpArray) {
                targetSortKeys[elIndex] = String(value);
                elIndex++;
              }
            }
          }
        }
        zlast = null;
        sortComponents = [];
        let lastIndex = 0;
        for (let idx = 0; idx < currentSortArr.length; idx++) {
          lastIndex = idx;
          if (!thingsToSort[idx]) {
            if (sortComponents.length & 1) {
              sortComponents.push(idx - 1);
            }
            zlast = null;
            continue;
          }
          if (!(sortComponents.length & 1)) {
            if (zlast !== null) {
              if (currentSortArr[idx] === zlast) {
                sortComponents.push(idx - 1);
              } else {
                thingsToSort[idx] = false;
              }
            }
            zlast = currentSortArr[idx];
          } else if (currentSortArr[idx] !== zlast) {
            sortComponents.push(idx - 1);
            zlast = currentSortArr[idx];
          }
        }
        if (sortComponents.length & 1) {
          sortComponents.push(lastIndex);
        }
        const arg = args[iNum];
        if (Array.isArray(arg)) {
          args[iNum] = currentSortArr;
        } else if (isSortableObject(arg)) {
          copyBackToObject(arg, currentSortArr, (_h = sortKeys[iNum]) != null ? _h : []);
        }
        sortArrs.splice(iNum, 1);
        sortKeys.splice(iNum, 1);
      }
    }
    return true;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_pad.js
  function array_pad(input, padSize, padValue) {
    let pad = [];
    const newArray = [];
    let newLength = 0;
    let diff = 0;
    let i = 0;
    if (Array.isArray(input) && !Number.isNaN(padSize)) {
      newLength = padSize < 0 ? padSize * -1 : padSize;
      diff = newLength - input.length;
      if (diff > 0) {
        for (i = 0; i < diff; i++) {
          newArray[i] = padValue;
        }
        pad = padSize < 0 ? [...newArray, ...input] : [...input, ...newArray];
      } else {
        pad = input;
      }
    }
    return pad;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_pop.js
  function array_pop(inputArr) {
    var _a;
    let key2 = "";
    let lastKey = "";
    if (Array.isArray(inputArr)) {
      if (!inputArr.length) {
        return null;
      }
      return (_a = inputArr.pop()) != null ? _a : null;
    } else {
      for (key2 in inputArr) {
        if (inputArr.hasOwnProperty(key2)) {
          lastKey = key2;
        }
      }
      if (lastKey) {
        const tmp = inputArr[lastKey];
        if (tmp === void 0) {
          return null;
        }
        delete inputArr[lastKey];
        return tmp;
      } else {
        return null;
      }
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_product.js
  function array_product(input) {
    let idx = 0;
    let product = 1;
    let il = 0;
    if (!Array.isArray(input)) {
      return null;
    }
    il = input.length;
    while (idx < il) {
      const numeric = Number(input[idx]);
      product *= Number.isNaN(numeric) ? 0 : numeric;
      idx++;
    }
    return product;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_push.js
  function array_push(inputArr, ...values) {
    const allDigits = /^\d+$/;
    let size = 0;
    let highestIdx = 0;
    let len = 0;
    if (Array.isArray(inputArr)) {
      for (const value of values) {
        inputArr.push(value);
      }
      return inputArr.length;
    }
    const target = toPhpArrayObject(inputArr);
    for (const pr of Object.keys(target)) {
      ++len;
      if (allDigits.test(pr)) {
        size = parseInt(pr, 10);
        highestIdx = size > highestIdx ? size : highestIdx;
      }
    }
    for (const value of values) {
      target[++highestIdx] = value;
    }
    return len + values.length;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_rand.js
  function array_rand(array, num) {
    var _a;
    const keys = Object.keys(array);
    if (typeof num === "undefined" || num === null) {
      num = 1;
    } else {
      num = +num;
    }
    if (isNaN(num) || num < 1 || num > keys.length) {
      return null;
    }
    for (let i = keys.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = keys[j];
      const current2 = keys[i];
      if (tmp === void 0 || current2 === void 0) {
        return null;
      }
      keys[j] = current2;
      keys[i] = tmp;
    }
    return num === 1 ? (_a = keys[0]) != null ? _a : null : keys.slice(0, num);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_reduce.js
  function array_reduce(aInput, callback, initial) {
    let carry = typeof initial === "undefined" ? null : initial;
    for (const value of aInput) {
      carry = callback(carry, value);
    }
    return carry;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_replace.js
  function array_replace(arr, firstReplacement, ...additionalReplacements) {
    const retObj = {};
    const arrObject = toPhpArrayObject(arr);
    for (const p in arrObject) {
      retObj[p] = arrObject[p];
    }
    for (const replacement of [firstReplacement, ...additionalReplacements]) {
      if (!isObjectLike(replacement)) {
        continue;
      }
      const current2 = toPhpArrayObject(replacement);
      for (const p in current2) {
        retObj[p] = current2[p];
      }
    }
    return retObj;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_replace_recursive.js
  var cloneReplaceTarget = (value) => {
    if (Array.isArray(value)) {
      return [...value];
    }
    return { ...value };
  };
  function array_replace_recursive(arr, ...replacements) {
    if (replacements.length < 1) {
      throw new Error("There should be at least 2 arguments passed to array_replace_recursive()");
    }
    const retObj = cloneReplaceTarget(arr);
    const retObjLike = toPhpArrayObject(retObj);
    for (const replacement of replacements) {
      const replacementObj = toPhpArrayObject(replacement);
      for (const p in replacementObj) {
        if (isObjectLike(retObjLike[p]) && isObjectLike(replacementObj[p])) {
          retObjLike[p] = array_replace_recursive(toPhpArrayObject(retObjLike[p]), toPhpArrayObject(replacementObj[p]));
        } else {
          retObjLike[p] = replacementObj[p];
        }
      }
    }
    return retObj;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_reverse.js
  function array_reverse(array, preserveKeys) {
    const preserve = preserveKeys === true;
    let result;
    if (Array.isArray(array) && !preserve) {
      result = array.slice(0).reverse();
    } else {
      const source = toPhpArrayObject(array);
      if (preserve) {
        const keys = Object.keys(source);
        const reversed = {};
        for (let index = keys.length - 1; index >= 0; index -= 1) {
          const key2 = keys[index];
          if (typeof key2 === "string") {
            reversed[key2] = source[key2];
          }
        }
        result = reversed;
      } else {
        result = Object.values(source).reverse();
      }
    }
    return result;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_search.js
  function array_search(needle, haystack, argStrict) {
    const strict = Boolean(argStrict);
    if (needle instanceof RegExp) {
      let regex = needle;
      if (!strict) {
        const flags2 = "i" + (needle.global ? "g" : "") + (needle.multiline ? "m" : "") + // sticky is FF only
        (needle.sticky ? "y" : "");
        regex = new RegExp(needle.source, flags2);
      }
      for (const [key2, value] of Object.entries(haystack)) {
        if (regex.test(String(value))) {
          return key2;
        }
      }
      return false;
    }
    for (const [key2, value] of Object.entries(haystack)) {
      if (strict && value === needle || !strict && value == needle) {
        return key2;
      }
    }
    return false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_shift.js
  function array_shift(inputArr) {
    var _a;
    if (inputArr.length === 0) {
      return null;
    }
    if (inputArr.length > 0) {
      return (_a = inputArr.shift()) != null ? _a : null;
    }
    return null;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_int.js
  function is_int(mixedVar2) {
    const num = Number(mixedVar2);
    return typeof mixedVar2 === "number" && mixedVar2 === num && Number.isFinite(num) && Number.isInteger(num);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_slice.js
  function array_slice(arr, offst, lgth, preserveKeys) {
    const preserve = preserveKeys === true;
    let result;
    if (Array.isArray(arr) && !(preserve && offst !== 0)) {
      if (lgth === void 0) {
        result = arr.slice(offst);
      } else if (lgth >= 0) {
        result = arr.slice(offst, offst + lgth);
      } else {
        result = arr.slice(offst, lgth);
      }
    } else {
      const sourceAssoc = {};
      let sourceLength = 0;
      if (Array.isArray(arr)) {
        for (let index = 0; index < arr.length; index += 1) {
          sourceLength += 1;
          sourceAssoc[String(index)] = arr[index];
        }
      } else {
        for (const key2 in arr) {
          sourceLength += 1;
          sourceAssoc[key2] = arr[key2];
        }
      }
      const normalizedOffset = offst < 0 ? sourceLength + offst : offst;
      const resolvedLength = lgth === void 0 ? sourceLength : lgth < 0 ? sourceLength + lgth - normalizedOffset : lgth;
      const sliced = {};
      let started = false;
      let sourceIndex = -1;
      let collected = 0;
      let sequentialKey = 0;
      for (const key2 in sourceAssoc) {
        sourceIndex += 1;
        if (collected >= resolvedLength) {
          break;
        }
        if (sourceIndex === normalizedOffset) {
          started = true;
        }
        if (!started) {
          continue;
        }
        collected += 1;
        if (is_int(key2) && !preserve) {
          sliced[String(sequentialKey)] = sourceAssoc[key2];
          sequentialKey += 1;
        } else {
          sliced[key2] = sourceAssoc[key2];
        }
      }
      result = sliced;
    }
    return result;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_splice.js
  var isAssocArray = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
  var toReplacementItems = (replacement) => {
    if (typeof replacement === "undefined") {
      return void 0;
    }
    if (Array.isArray(replacement)) {
      return replacement.slice();
    }
    if (isAssocArray(replacement)) {
      const values = [];
      for (const key2 in replacement) {
        values.push(replacement[key2]);
      }
      return values;
    }
    return [replacement];
  };
  var checkToUpIndices = (assoc, cursor, key2) => {
    if (assoc[String(cursor)] !== void 0) {
      const tmp = cursor;
      cursor += 1;
      if (cursor === Number.parseInt(key2, 10)) {
        cursor += 1;
      }
      cursor = checkToUpIndices(assoc, cursor, key2);
      assoc[String(cursor)] = assoc[String(tmp)];
      delete assoc[String(tmp)];
    }
    return cursor;
  };
  function array_splice(arr, offst, lgth, replacement) {
    const replacementItems = toReplacementItems(replacement);
    const sourceLength = Array.isArray(arr) ? arr.length : Object.keys(arr).length;
    const lengthToRemove = typeof lgth === "undefined" ? offst >= 0 ? sourceLength - offst : -offst : lgth < 0 ? (offst >= 0 ? sourceLength - offst : -offst) + lgth : lgth;
    if (Array.isArray(arr)) {
      const arrayInput = arr;
      if (replacementItems) {
        return arrayInput.splice(offst, lengthToRemove, ...replacementItems);
      }
      return arrayInput.splice(offst, lengthToRemove);
    }
    let totalLength = 0;
    let indexCursor = -1;
    let replacementCursor = 0;
    let numericCursor = -1;
    let returnsArray = true;
    let removedNumericCursor = 0;
    const removedItems = [];
    const removedAssoc = {};
    const assoc = arr;
    for (const _key in assoc) {
      totalLength += 1;
    }
    const normalizedOffset = offst >= 0 ? offst : totalLength + offst;
    for (const key2 in assoc) {
      indexCursor += 1;
      if (indexCursor < normalizedOffset) {
        if (is_int(key2)) {
          numericCursor += 1;
          if (Number.parseInt(key2, 10) !== numericCursor) {
            checkToUpIndices(assoc, numericCursor, key2);
            assoc[String(numericCursor)] = assoc[key2];
            delete assoc[key2];
          }
        }
        continue;
      }
      if (returnsArray && is_int(key2)) {
        removedItems.push(assoc[key2]);
        removedAssoc[String(removedNumericCursor)] = assoc[key2];
        removedNumericCursor += 1;
      } else {
        removedAssoc[key2] = assoc[key2];
        returnsArray = false;
      }
      if (replacementItems && replacementCursor < replacementItems.length) {
        assoc[key2] = replacementItems[replacementCursor];
        replacementCursor += 1;
      } else {
        delete assoc[key2];
      }
    }
    return returnsArray ? removedItems : removedAssoc;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_sum.js
  function array_sum(array) {
    let sum = 0;
    if (array === null || typeof array !== "object") {
      return null;
    }
    const values = toPhpArrayObject(array);
    for (const value of Object.values(values)) {
      const parsed = parseFloat(String(value));
      if (!isNaN(parsed)) {
        sum += parsed;
      }
    }
    return sum;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_udiff.js
  function array_udiff(arr1, ...arraysAndCallback) {
    const retArr = {};
    const callback = arraysAndCallback.at(-1);
    if (typeof callback === "undefined" || !isPhpCallableDescriptor(callback)) {
      throw new Error("array_udiff(): Invalid callback");
    }
    const arrays = arraysAndCallback.slice(0, -1).map((value) => toPhpArrayObject(value));
    const cb = resolveNumericComparator(callback, "array_udiff(): Invalid callback");
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1)) {
      for (const arr of arrays) {
        for (const [, arrValue] of entriesOfPhpAssoc(arr)) {
          if (cb(arrValue, arr1Value) === 0) {
            continue arr1keys;
          }
        }
      }
      retArr[k1] = arr1Value;
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_udiff_assoc.js
  function array_udiff_assoc(arr1, ...arraysAndCallback) {
    const retArr = {};
    const callback = arraysAndCallback.at(-1);
    if (typeof callback === "undefined" || !isPhpCallableDescriptor(callback)) {
      throw new Error("array_udiff_assoc(): Invalid callback");
    }
    const arrays = arraysAndCallback.slice(0, -1).map((value) => toPhpArrayObject(value));
    const cb = resolveNumericComparator(callback, "array_udiff_assoc(): Invalid callback");
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1)) {
      for (const arr of arrays) {
        for (const [k, arrValue] of entriesOfPhpAssoc(arr)) {
          if (cb(arrValue, arr1Value) === 0 && k === k1) {
            continue arr1keys;
          }
        }
      }
      retArr[k1] = arr1Value;
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_udiff_uassoc.js
  function array_udiff_uassoc(arr1, ...arraysAndComparators) {
    const retArr = {};
    const keyCallback = arraysAndComparators.at(-1);
    const valueCallback = arraysAndComparators.at(-2);
    if (typeof keyCallback === "undefined" || typeof valueCallback === "undefined" || !isPhpCallableDescriptor(keyCallback) || !isPhpCallableDescriptor(valueCallback)) {
      throw new Error("array_udiff_uassoc(): Invalid callback");
    }
    const arrays = arraysAndComparators.slice(0, -2).map((value) => toPhpArrayObject(value));
    const keyComparator = resolveNumericComparator(keyCallback, "array_udiff_uassoc(): Invalid key callback");
    const valueComparator = resolveNumericComparator(valueCallback, "array_udiff_uassoc(): Invalid value callback");
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1)) {
      for (const arr of arrays) {
        for (const [k, arrValue] of entriesOfPhpAssoc(arr)) {
          if (valueComparator(arrValue, arr1Value) === 0 && keyComparator(k, k1) === 0) {
            continue arr1keys;
          }
        }
      }
      retArr[k1] = arr1Value;
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_uintersect.js
  function array_uintersect(arr1, ...arraysAndCallback) {
    const retArr = {};
    const callback = arraysAndCallback.at(-1);
    if (typeof callback === "undefined" || !isPhpCallableDescriptor(callback)) {
      throw new Error("array_uintersect(): Invalid callback");
    }
    const arrays = arraysAndCallback.slice(0, -1).map((value) => toPhpArrayObject(value));
    const valueComparator = resolveNumericComparator(callback, "array_uintersect(): Invalid callback");
    const lastArrayIndex = arrays.length - 1;
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1)) {
      arrs: for (const [i, arr] of arrays.entries()) {
        for (const [, arrValue] of entriesOfPhpAssoc(arr)) {
          if (valueComparator(arrValue, arr1Value) === 0) {
            if (i === lastArrayIndex) {
              retArr[k1] = arr1Value;
            }
            continue arrs;
          }
        }
        continue arr1keys;
      }
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_uintersect_uassoc.js
  function array_uintersect_uassoc(arr1, ...arraysAndComparators) {
    const retArr = {};
    const keyCallback = arraysAndComparators.at(-1);
    const valueCallback = arraysAndComparators.at(-2);
    if (typeof keyCallback === "undefined" || typeof valueCallback === "undefined" || !isPhpCallableDescriptor(keyCallback) || !isPhpCallableDescriptor(valueCallback)) {
      throw new Error("array_uintersect_uassoc(): Invalid callback");
    }
    const arrays = arraysAndComparators.slice(0, -2).map((value) => toPhpArrayObject(value));
    const lastArrayIndex = arrays.length - 1;
    const keyComparator = resolveNumericComparator(keyCallback, "array_uintersect_uassoc(): Invalid key callback");
    const valueComparator = resolveNumericComparator(valueCallback, "array_uintersect_uassoc(): Invalid value callback");
    arr1keys: for (const [k1, arr1Value] of entriesOfPhpAssoc(arr1)) {
      arrs: for (const [i, arr] of arrays.entries()) {
        for (const [k, arrValue] of entriesOfPhpAssoc(arr)) {
          if (valueComparator(arrValue, arr1Value) === 0 && keyComparator(k, k1) === 0) {
            if (i === lastArrayIndex) {
              retArr[k1] = arr1Value;
            }
            continue arrs;
          }
        }
        continue arr1keys;
      }
    }
    return retArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_unique.js
  function array_unique(inputArr) {
    const tmpArr2 = {};
    const inputObj = toPhpArrayObject(inputArr);
    const _arraySearch = function(needle, haystack) {
      let fkey = "";
      for (fkey in haystack) {
        if (Object.hasOwn(haystack, fkey)) {
          if (String(haystack[fkey]) === String(needle)) {
            return fkey;
          }
        }
      }
      return false;
    };
    for (const [key2, val] of entriesOfPhpAssoc(inputObj)) {
      if (_arraySearch(val, tmpArr2) === false) {
        tmpArr2[key2] = val;
      }
    }
    return tmpArr2;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_unshift.js
  function array_unshift(array, ...values) {
    const reversedValues = values.slice().reverse();
    for (const value of reversedValues) {
      array.unshift(value);
    }
    return array.length;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_values.js
  var isBoxedScalar = (value) => {
    if (typeof value !== "object" || value === null) {
      return false;
    }
    const objectTag = Object.prototype.toString.call(value);
    return objectTag === "[object String]" || objectTag === "[object Number]" || objectTag === "[object Boolean]";
  };
  var describeArrayValuesArgument = (value) => {
    if (typeof value === "string") {
      return "string";
    }
    if (typeof value === "boolean") {
      return "bool";
    }
    if (typeof value === "number") {
      return Number.isInteger(value) ? "int" : "float";
    }
    if (typeof value === "bigint") {
      return "int";
    }
    if (typeof value === "undefined" || value === null) {
      return "null";
    }
    if (typeof value === "object") {
      const objectTag = Object.prototype.toString.call(value);
      if (objectTag === "[object String]") {
        return "string";
      }
      if (objectTag === "[object Number]") {
        return Number.isInteger(Number(value.valueOf())) ? "int" : "float";
      }
      if (objectTag === "[object Boolean]") {
        return "bool";
      }
      return "object";
    }
    return typeof value;
  };
  function array_values(input) {
    if (typeof input !== "object" || input === null || isBoxedScalar(input)) {
      throw new TypeError(`array_values(): Argument #1 ($array) must be of type array, ${describeArrayValuesArgument(input)} given`);
    }
    return Object.values(input);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_walk.js
  function array_walk(array, funcname, userdata) {
    if (!array || typeof array !== "object") {
      return false;
    }
    try {
      const hasUserdata = typeof userdata !== "undefined";
      const callback = funcname;
      if (Array.isArray(array)) {
        for (const [index, value] of array.entries()) {
          if (hasUserdata) {
            Reflect.apply(callback, void 0, [value, index, userdata]);
          } else {
            Reflect.apply(callback, void 0, [value, index]);
          }
        }
        return true;
      }
      const target = toPhpArrayObject(array);
      for (const [key2, value] of Object.entries(target)) {
        if (hasUserdata) {
          Reflect.apply(callback, void 0, [value, key2, userdata]);
        } else {
          Reflect.apply(callback, void 0, [value, key2]);
        }
      }
    } catch (_e) {
      return false;
    }
    return true;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/array_walk_recursive.js
  function array_walk_recursive(array, funcname, userdata) {
    if (!isObjectLike(array)) {
      return false;
    }
    if (typeof funcname !== "function") {
      return false;
    }
    const hasUserdata = typeof userdata !== "undefined";
    const callCallback = (value, key2) => {
      try {
        if (hasUserdata) {
          Reflect.apply(funcname, void 0, [value, key2, userdata]);
        } else {
          Reflect.apply(funcname, void 0, [value, key2]);
        }
        return true;
      } catch (_e) {
        return false;
      }
    };
    const walkList = (list) => {
      for (const [index, value] of list.entries()) {
        if (Array.isArray(value)) {
          if (!walkList(value)) {
            return false;
          }
          continue;
        }
        if (!callCallback(value, index)) {
          return false;
        }
      }
      return true;
    };
    const walkAssoc = (assoc) => {
      for (const [key2, value] of Object.entries(assoc)) {
        if (Array.isArray(value)) {
          if (!walkList(value)) {
            return false;
          }
          continue;
        }
        if (!callCallback(value, key2)) {
          return false;
        }
      }
      return true;
    };
    if (Array.isArray(array)) {
      return walkList(array);
    }
    return walkAssoc(toPhpArrayObject(array));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/i18n/i18n_loc_get_default.js
  function i18n_loc_get_default() {
    var _a;
    const runtime = ensurePhpRuntimeState();
    return (_a = runtime.locale_default) != null ? _a : "en_US_POSIX";
  }

  // ../../workspace/dwf-libs-study/package/esm/php/_helpers/_phpCastString.js
  function _phpCastString(value) {
    if (typeof value === "boolean") {
      return value ? "1" : "";
    }
    if (typeof value === "string") {
      return value;
    }
    if (typeof value === "number") {
      if (isNaN(value)) {
        return "NAN";
      }
      if (!isFinite(value)) {
        return (value < 0 ? "-" : "") + "INF";
      }
      return value + "";
    }
    if (typeof value === "undefined") {
      return "";
    }
    if (typeof value === "object") {
      if (Array.isArray(value)) {
        return "Array";
      }
      if (value !== null) {
        return "Object";
      }
      return "";
    }
    throw new Error("Unsupported value type");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strnatcmp.js
  function strnatcmp(left, right) {
    const leadingZeros = /^0+(?=\d)/;
    const whitespace = /^\s/;
    const digit = /^\d/;
    let leftValue = _phpCastString(left);
    let rightValue = _phpCastString(right);
    if (!leftValue.length || !rightValue.length) {
      return leftValue.length - rightValue.length;
    }
    let i = 0;
    let j = 0;
    leftValue = leftValue.replace(leadingZeros, "");
    rightValue = rightValue.replace(leadingZeros, "");
    while (i < leftValue.length && j < rightValue.length) {
      while (whitespace.test(leftValue.charAt(i))) {
        i++;
      }
      while (whitespace.test(rightValue.charAt(j))) {
        j++;
      }
      let ac = leftValue.charAt(i);
      let bc = rightValue.charAt(j);
      let aIsDigit = digit.test(ac);
      let bIsDigit = digit.test(bc);
      if (aIsDigit && bIsDigit) {
        let bias = 0;
        const fractional = ac === "0" || bc === "0";
        do {
          if (!aIsDigit) {
            return -1;
          } else if (!bIsDigit) {
            return 1;
          } else if (ac < bc) {
            if (!bias) {
              bias = -1;
            }
            if (fractional) {
              return -1;
            }
          } else if (ac > bc) {
            if (!bias) {
              bias = 1;
            }
            if (fractional) {
              return 1;
            }
          }
          ac = leftValue.charAt(++i);
          bc = rightValue.charAt(++j);
          aIsDigit = digit.test(ac);
          bIsDigit = digit.test(bc);
        } while (aIsDigit || bIsDigit);
        if (!fractional && bias) {
          return bias;
        }
        continue;
      }
      if (!ac || !bc) {
        continue;
      } else if (ac < bc) {
        return -1;
      } else if (ac > bc) {
        return 1;
      }
      i++;
      j++;
    }
    const iBeforeStrEnd = i < leftValue.length;
    const jBeforeStrEnd = j < rightValue.length;
    if (iBeforeStrEnd && !jBeforeStrEnd) {
      return 1;
    }
    if (!iBeforeStrEnd && jBeforeStrEnd) {
      return -1;
    }
    return 0;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/arsort.js
  var isDenseArrayList = (value) => {
    const keys = Object.keys(value);
    return keys.length === value.length && keys.every((key2, index) => key2 === String(index));
  };
  var setSortableEntry = (target, key2, value) => {
    Object.defineProperty(target, key2, {
      value,
      configurable: true,
      enumerable: true,
      writable: true
    });
  };
  var toSortablePrimitive = (value) => {
    if (typeof value === "string" || typeof value === "number" || typeof value === "bigint" || typeof value === "boolean") {
      return value;
    }
    return String(value != null ? value : "");
  };
  function arsort(inputArr, sortFlags) {
    var _a, _b;
    const runtime = ensurePhpRuntimeState();
    const valArr = [];
    const regularSortDesc = (leftValue, rightValue) => {
      const left = toSortablePrimitive(leftValue);
      const right = toSortablePrimitive(rightValue);
      return left < right ? 1 : left > right ? -1 : 0;
    };
    let sorter = regularSortDesc;
    switch (sortFlags) {
      case "SORT_STRING":
        sorter = (a, b) => {
          var _a2;
          return Number((_a2 = strnatcmp(b, a)) != null ? _a2 : 0);
        };
        break;
      case "SORT_LOCALE_STRING": {
        const locale = runtime.locales[i18n_loc_get_default()];
        if (locale == null ? void 0 : locale.sorting) {
          const localeSorter = locale.sorting;
          sorter = (a, b) => localeSorter(b, a);
        }
        break;
      }
      case "SORT_NUMERIC":
        sorter = (a, b) => Number(b) - Number(a);
        break;
      case "SORT_REGULAR":
        sorter = regularSortDesc;
        break;
      default:
        sorter = regularSortDesc;
        break;
    }
    const iniVal = String((_b = (_a = runtime.ini["locutus.sortByReference"]) == null ? void 0 : _a.local_value) != null ? _b : "") || "on";
    const sortByReference = iniVal === "on";
    if (Array.isArray(inputArr) && isDenseArrayList(inputArr)) {
      const sortedValues = [...inputArr].sort(sorter);
      const target = sortByReference ? inputArr : [];
      if (sortByReference) {
        target.length = 0;
      }
      for (const value of sortedValues) {
        target.push(value);
      }
      return sortByReference ? true : target;
    }
    for (const [key2, value] of Object.entries(inputArr)) {
      valArr.push([key2, value]);
      if (sortByReference) {
        Reflect.deleteProperty(inputArr, key2);
      }
    }
    valArr.sort((a, b) => sorter(a[1], b[1]));
    const populateArr = sortByReference ? inputArr : Array.isArray(inputArr) ? [] : {};
    for (const [key2, value] of valArr) {
      setSortableEntry(populateArr, key2, value);
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/asort.js
  var isDenseArrayList2 = (value) => {
    const keys = Object.keys(value);
    return keys.length === value.length && keys.every((key2, index) => key2 === String(index));
  };
  var setSortableEntry2 = (target, key2, value) => {
    Object.defineProperty(target, key2, {
      value,
      configurable: true,
      enumerable: true,
      writable: true
    });
  };
  var toSortablePrimitive2 = (value) => {
    if (typeof value === "string" || typeof value === "number" || typeof value === "bigint" || typeof value === "boolean") {
      return value;
    }
    return String(value != null ? value : "");
  };
  function asort(inputArr, sortFlags) {
    var _a, _b;
    const runtime = ensurePhpRuntimeState();
    const valArr = [];
    const regularSortAsc = (leftValue, rightValue) => {
      const left = toSortablePrimitive2(leftValue);
      const right = toSortablePrimitive2(rightValue);
      return left > right ? 1 : left < right ? -1 : 0;
    };
    let sorter = regularSortAsc;
    switch (sortFlags) {
      case "SORT_STRING":
        sorter = (a, b) => {
          var _a2;
          return Number((_a2 = strnatcmp(a, b)) != null ? _a2 : 0);
        };
        break;
      case "SORT_LOCALE_STRING": {
        const locale = runtime.locales[i18n_loc_get_default()];
        if (locale == null ? void 0 : locale.sorting) {
          sorter = locale.sorting;
        }
        break;
      }
      case "SORT_NUMERIC":
        sorter = (a, b) => Number(a) - Number(b);
        break;
      case "SORT_REGULAR":
        sorter = regularSortAsc;
        break;
      default:
        sorter = regularSortAsc;
        break;
    }
    const iniVal = String((_b = (_a = runtime.ini["locutus.sortByReference"]) == null ? void 0 : _a.local_value) != null ? _b : "") || "on";
    const sortByReference = iniVal === "on";
    if (Array.isArray(inputArr) && isDenseArrayList2(inputArr)) {
      const sortedValues = [...inputArr].sort(sorter);
      const target = sortByReference ? inputArr : [];
      if (sortByReference) {
        target.length = 0;
      }
      for (const value of sortedValues) {
        target.push(value);
      }
      return sortByReference ? true : target;
    }
    for (const [key2, value] of Object.entries(inputArr)) {
      valArr.push([key2, value]);
      if (sortByReference) {
        Reflect.deleteProperty(inputArr, key2);
      }
    }
    valArr.sort((a, b) => sorter(a[1], b[1]));
    const populateArr = sortByReference ? inputArr : Array.isArray(inputArr) ? [] : {};
    for (const [key2, value] of valArr) {
      setSortableEntry2(populateArr, key2, value);
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/count.js
  var isCountable = (value) => {
    if (!value || typeof value !== "object") {
      return false;
    }
    const valuePrototype = Object.getPrototypeOf(value);
    return valuePrototype === Array.prototype || valuePrototype === Object.prototype;
  };
  function count(mixedVar2, mode = 0) {
    let cnt = 0;
    if (mixedVar2 === null || typeof mixedVar2 === "undefined") {
      return 0;
    }
    if (typeof mixedVar2 !== "object") {
      return 1;
    }
    const prototype = Object.getPrototypeOf(mixedVar2);
    if (prototype !== Array.prototype && prototype !== Object.prototype) {
      return 1;
    }
    const recursiveMode = mode === "COUNT_RECURSIVE" || mode === 1;
    if (Array.isArray(mixedVar2)) {
      for (const key2 of Object.keys(mixedVar2)) {
        cnt++;
        const value = mixedVar2[Number(key2)];
        if (recursiveMode && isCountable(value)) {
          cnt += count(value, 1);
        }
      }
      return cnt;
    }
    for (const value of Object.values(mixedVar2)) {
      cnt++;
      if (recursiveMode && isCountable(value)) {
        cnt += count(value, 1);
      }
    }
    return cnt;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/_helpers/_arrayPointers.js
  var findPointerIndex = (pointers, target) => {
    for (let index = 0; index < pointers.length; index += 1) {
      if (pointers[index] === target) {
        return index;
      }
    }
    return -1;
  };
  function getPointerState(target, initialize = true) {
    const runtime = ensurePhpRuntimeState();
    const pointers = runtime.pointers;
    const pointerTarget = target;
    let index = findPointerIndex(pointers, pointerTarget);
    if (index === -1) {
      if (!initialize) {
        return null;
      }
      pointers.push(pointerTarget, 0);
      index = pointers.length - 2;
    }
    const cursorValue = pointers[index + 1];
    const cursor = typeof cursorValue === "number" ? cursorValue : 0;
    return {
      cursor,
      setCursor: (nextCursor) => {
        pointers[index + 1] = nextCursor;
      }
    };
  }
  function getArrayLikeLength(target) {
    if (Array.isArray(target)) {
      return target.length;
    }
    let count2 = 0;
    for (const _key in target) {
      count2 += 1;
    }
    return count2;
  }
  function getEntryAtCursor(target, cursor) {
    if (cursor < 0) {
      return null;
    }
    if (Array.isArray(target)) {
      if (cursor >= target.length) {
        return null;
      }
      const value = target[cursor];
      if (typeof value === "undefined") {
        return null;
      }
      return [cursor, value];
    }
    let index = 0;
    for (const [key2, value] of entriesOfPhpAssoc(target)) {
      if (index === cursor) {
        return [key2, value];
      }
      index += 1;
    }
    return null;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/current.js
  function current(arr) {
    const state = getPointerState(arr, true);
    if (!state) {
      return false;
    }
    const entry = getEntryAtCursor(arr, state.cursor);
    return entry ? entry[1] : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/each.js
  function each(arr) {
    const state = getPointerState(arr, true);
    if (!state) {
      return false;
    }
    const entry = getEntryAtCursor(arr, state.cursor);
    if (!entry) {
      return false;
    }
    state.setCursor(state.cursor + 1);
    const key2 = entry[0];
    const value = entry[1];
    const returnArrayOnly = getPhpObjectEntry(each, "returnArrayOnly") === true;
    if (returnArrayOnly) {
      return [key2, value];
    }
    return {
      1: value,
      value,
      0: key2,
      key: key2
    };
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/end.js
  function end(arr) {
    const state = getPointerState(arr, true);
    if (!state) {
      return false;
    }
    const lastIndex = getArrayLikeLength(arr) - 1;
    if (lastIndex < 0) {
      return false;
    }
    const entry = getEntryAtCursor(arr, lastIndex);
    if (!entry) {
      return false;
    }
    state.setCursor(lastIndex);
    return entry[1];
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/in_array.js
  function in_array(needle, haystack, argStrict) {
    const strict = !!argStrict;
    if (Array.isArray(haystack)) {
      if (strict) {
        for (const key2 in haystack) {
          if (haystack[Number(key2)] === needle) {
            return true;
          }
        }
      } else {
        for (const key2 in haystack) {
          if (haystack[Number(key2)] == needle) {
            return true;
          }
        }
      }
    } else if (strict) {
      for (const key2 in haystack) {
        if (haystack[key2] === needle) {
          return true;
        }
      }
    } else {
      for (const key2 in haystack) {
        if (haystack[key2] == needle) {
          return true;
        }
      }
    }
    return false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/key.js
  function key(arr) {
    const state = getPointerState(arr, true);
    if (!state) {
      return false;
    }
    const entry = getEntryAtCursor(arr, state.cursor);
    return entry ? entry[0] : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/krsort.js
  function krsort(inputArr, sortFlags) {
    var _a, _b;
    const tmpArr = {};
    const keys = [];
    let sorter;
    let i;
    let k;
    let sortByReference = false;
    let populateArr = {};
    const runtime = ensurePhpRuntimeState();
    switch (sortFlags) {
      case "SORT_STRING":
        sorter = function(a, b) {
          var _a2;
          return Number((_a2 = strnatcmp(b, a)) != null ? _a2 : 0);
        };
        break;
      case "SORT_LOCALE_STRING": {
        const loc = i18n_loc_get_default();
        const locale = runtime.locales[loc];
        if (locale == null ? void 0 : locale.sorting) {
          sorter = locale.sorting;
        }
        break;
      }
      case "SORT_NUMERIC":
        sorter = function(a, b) {
          return Number(b) - Number(a);
        };
        break;
      case "SORT_REGULAR":
      default:
        sorter = function(b, a) {
          const aFloat = parseFloat(a);
          const bFloat = parseFloat(b);
          const aNumeric = aFloat + "" === a;
          const bNumeric = bFloat + "" === b;
          if (aNumeric && bNumeric) {
            return aFloat > bFloat ? 1 : aFloat < bFloat ? -1 : 0;
          } else if (aNumeric && !bNumeric) {
            return 1;
          } else if (!aNumeric && bNumeric) {
            return -1;
          }
          return a > b ? 1 : a < b ? -1 : 0;
        };
        break;
    }
    for (k in inputArr) {
      if (inputArr.hasOwnProperty(k)) {
        keys.push(k);
      }
    }
    keys.sort(sorter);
    const iniVal = String((_b = (_a = runtime.ini["locutus.sortByReference"]) == null ? void 0 : _a.local_value) != null ? _b : "") || "on";
    sortByReference = iniVal === "on";
    populateArr = sortByReference ? inputArr : populateArr;
    for (i = 0; i < keys.length; i++) {
      const keyName = keys[i];
      if (typeof keyName === "undefined") {
        continue;
      }
      k = keyName;
      const value = inputArr[k];
      if (sortByReference) {
        delete inputArr[k];
      }
      if (typeof value === "undefined") {
        continue;
      }
      tmpArr[k] = value;
    }
    for (const i2 in tmpArr) {
      if (tmpArr.hasOwnProperty(i2)) {
        const value = tmpArr[i2];
        if (typeof value === "undefined") {
          continue;
        }
        populateArr[i2] = value;
      }
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/ksort.js
  function ksort(inputArr, sortFlags) {
    var _a, _b;
    const tmpArr = {};
    const keys = [];
    let sorter;
    let i;
    let k;
    let sortByReference = false;
    let populateArr = {};
    const runtime = ensurePhpRuntimeState();
    switch (sortFlags) {
      case "SORT_STRING":
        sorter = function(a, b) {
          var _a2;
          return Number((_a2 = strnatcmp(b, a)) != null ? _a2 : 0);
        };
        break;
      case "SORT_LOCALE_STRING": {
        const loc = i18n_loc_get_default();
        const locale = runtime.locales[loc];
        if (locale == null ? void 0 : locale.sorting) {
          sorter = locale.sorting;
        }
        break;
      }
      case "SORT_NUMERIC":
        sorter = function(a, b) {
          return Number(a) - Number(b);
        };
        break;
      default:
        sorter = function(a, b) {
          const aFloat = parseFloat(a);
          const bFloat = parseFloat(b);
          const aNumeric = aFloat + "" === a;
          const bNumeric = bFloat + "" === b;
          if (aNumeric && bNumeric) {
            return aFloat > bFloat ? 1 : aFloat < bFloat ? -1 : 0;
          } else if (aNumeric && !bNumeric) {
            return 1;
          } else if (!aNumeric && bNumeric) {
            return -1;
          }
          return a > b ? 1 : a < b ? -1 : 0;
        };
        break;
    }
    for (k in inputArr) {
      if (inputArr.hasOwnProperty(k)) {
        keys.push(k);
      }
    }
    keys.sort(sorter);
    const iniVal = String((_b = (_a = runtime.ini["locutus.sortByReference"]) == null ? void 0 : _a.local_value) != null ? _b : "") || "on";
    sortByReference = iniVal === "on";
    populateArr = sortByReference ? inputArr : populateArr;
    for (i = 0; i < keys.length; i++) {
      const keyName = keys[i];
      if (typeof keyName === "undefined") {
        continue;
      }
      k = keyName;
      const value = inputArr[k];
      if (sortByReference) {
        delete inputArr[k];
      }
      if (typeof value === "undefined") {
        continue;
      }
      tmpArr[k] = value;
    }
    for (const i2 in tmpArr) {
      if (tmpArr.hasOwnProperty(i2)) {
        const value = tmpArr[i2];
        if (typeof value === "undefined") {
          continue;
        }
        populateArr[i2] = value;
      }
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/info/ini_get.js
  function ini_get(varname) {
    const runtime = ensurePhpRuntimeState();
    const entry = runtime.ini[varname];
    if (entry && entry.local_value !== void 0) {
      if (entry.local_value === null) {
        return "";
      }
      return String(entry.local_value);
    }
    return "";
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strnatcasecmp.js
  function strnatcasecmp(...providedArgs) {
    if (providedArgs.length !== 2) {
      return null;
    }
    const [a, b] = providedArgs;
    return strnatcmp(_phpCastString(a).toLowerCase(), _phpCastString(b).toLowerCase());
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/natcasesort.js
  function natcasesort(inputArr) {
    const valArr = [];
    let k;
    let i;
    let sortByReference = false;
    let populateArr = {};
    const iniVal = ini_get("locutus.sortByReference") || "on";
    sortByReference = iniVal === "on";
    populateArr = sortByReference ? inputArr : populateArr;
    for (k in inputArr) {
      if (inputArr.hasOwnProperty(k)) {
        const value = inputArr[k];
        if (value === void 0) {
          continue;
        }
        valArr.push([k, value]);
        if (sortByReference) {
          delete inputArr[k];
        }
      }
    }
    valArr.sort(function(a, b) {
      var _a;
      return Number((_a = strnatcasecmp(a[1], b[1])) != null ? _a : 0);
    });
    for (i = 0; i < valArr.length; i++) {
      const pair = valArr[i];
      if (!pair) {
        continue;
      }
      populateArr[pair[0]] = pair[1];
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/natsort.js
  function natsort(inputArr) {
    const valArr = [];
    let k;
    let i;
    let sortByReference = false;
    let populateArr = {};
    const iniVal = ini_get("locutus.sortByReference") || "on";
    sortByReference = iniVal === "on";
    populateArr = sortByReference ? inputArr : populateArr;
    for (k in inputArr) {
      if (inputArr.hasOwnProperty(k)) {
        const value = inputArr[k];
        if (value === void 0) {
          continue;
        }
        valArr.push([k, value]);
        if (sortByReference) {
          delete inputArr[k];
        }
      }
    }
    valArr.sort(function(a, b) {
      var _a;
      return Number((_a = strnatcmp(a[1], b[1])) != null ? _a : 0);
    });
    for (i = 0; i < valArr.length; i++) {
      const pair = valArr[i];
      if (!pair) {
        continue;
      }
      populateArr[pair[0]] = pair[1];
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/next.js
  function next(arr) {
    const state = getPointerState(arr, true);
    if (!state) {
      return false;
    }
    const nextCursor = state.cursor + 1;
    const entry = getEntryAtCursor(arr, nextCursor);
    if (!entry) {
      return false;
    }
    state.setCursor(nextCursor);
    return entry[1];
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/pos.js
  function pos(arr) {
    return current(arr);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/prev.js
  function prev(arr) {
    const state = getPointerState(arr, false);
    if (!state || state.cursor === 0) {
      return false;
    }
    const previousCursor = state.cursor - 1;
    const entry = getEntryAtCursor(arr, previousCursor);
    if (!entry) {
      return false;
    }
    state.setCursor(previousCursor);
    return entry[1];
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/range.js
  function range(low, high, step) {
    const matrix = [];
    let iVal;
    let endval;
    const walker = step || 1;
    let chars = false;
    const lowIsNumeric = !Number.isNaN(Number(low));
    const highIsNumeric = !Number.isNaN(Number(high));
    if (lowIsNumeric && highIsNumeric) {
      iVal = Number(low);
      endval = Number(high);
    } else if (!lowIsNumeric && !highIsNumeric) {
      chars = true;
      iVal = String(low).charCodeAt(0);
      endval = String(high).charCodeAt(0);
    } else {
      iVal = lowIsNumeric ? Number(low) : 0;
      endval = highIsNumeric ? Number(high) : 0;
    }
    const plus = !(iVal > endval);
    if (plus) {
      while (iVal <= endval) {
        matrix.push(chars ? String.fromCharCode(iVal) : iVal);
        iVal += walker;
      }
    } else {
      while (iVal >= endval) {
        matrix.push(chars ? String.fromCharCode(iVal) : iVal);
        iVal -= walker;
      }
    }
    return matrix;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/reset.js
  function reset(arr) {
    const state = getPointerState(arr, true);
    if (!state) {
      return false;
    }
    const entry = getEntryAtCursor(arr, 0);
    if (!entry) {
      return false;
    }
    state.setCursor(0);
    return entry[1];
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/rsort.js
  var toSortablePrimitive3 = (value) => {
    if (typeof value === "string" || typeof value === "number" || typeof value === "bigint" || typeof value === "boolean") {
      return value;
    }
    return String(value != null ? value : "");
  };
  function rsort(inputArr, sortFlags) {
    var _a, _b;
    const runtime = ensurePhpRuntimeState();
    const regularSortDesc = (leftValue, rightValue) => {
      const left = toSortablePrimitive3(leftValue);
      const right = toSortablePrimitive3(rightValue);
      return left < right ? 1 : left > right ? -1 : 0;
    };
    let sorter;
    switch (sortFlags) {
      case "SORT_STRING":
        sorter = (a, b) => {
          var _a2;
          return Number((_a2 = strnatcmp(b, a)) != null ? _a2 : 0);
        };
        break;
      case "SORT_LOCALE_STRING": {
        const locale = runtime.locales[i18n_loc_get_default()];
        if (locale == null ? void 0 : locale.sorting) {
          sorter = locale.sorting;
        }
        break;
      }
      case "SORT_NUMERIC":
        sorter = (a, b) => Number(b) - Number(a);
        break;
      case "SORT_REGULAR":
        sorter = regularSortDesc;
        break;
      default:
        sorter = regularSortDesc;
        break;
    }
    const iniVal = String((_b = (_a = runtime.ini["locutus.sortByReference"]) == null ? void 0 : _a.local_value) != null ? _b : "") || "on";
    const sortByReference = iniVal === "on";
    const populateArr = sortByReference ? inputArr : {};
    const values = [];
    for (const [key2, value] of Object.entries(inputArr)) {
      values.push(value);
      if (sortByReference) {
        delete inputArr[key2];
      }
    }
    values.sort(sorter);
    for (const [index, value] of values.entries()) {
      populateArr[index] = value;
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/shuffle.js
  function shuffle(inputArr) {
    const valArr = [];
    let k = "";
    let i = 0;
    let sortByReference = false;
    let populateArr = [];
    for (k in inputArr) {
      if (inputArr.hasOwnProperty(k)) {
        const value = inputArr[k];
        if (value === void 0) {
          continue;
        }
        valArr.push(value);
        if (sortByReference) {
          delete inputArr[k];
        }
      }
    }
    valArr.sort(function() {
      return 0.5 - Math.random();
    });
    const iniVal = ini_get("locutus.sortByReference") || "on";
    sortByReference = iniVal === "on";
    populateArr = sortByReference ? inputArr : populateArr;
    for (i = 0; i < valArr.length; i++) {
      if (Array.isArray(populateArr)) {
        const value = valArr[i];
        if (value === void 0) {
          continue;
        }
        populateArr[i] = value;
      } else {
        const value = valArr[i];
        if (value === void 0) {
          continue;
        }
        populateArr[String(i)] = value;
      }
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/sizeof.js
  function sizeof(mixedVar2, mode) {
    return count(mixedVar2, mode != null ? mode : 0);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/sort.js
  var toSortablePrimitive4 = (value) => {
    if (typeof value === "string" || typeof value === "number" || typeof value === "bigint" || typeof value === "boolean") {
      return value;
    }
    return String(value != null ? value : "");
  };
  function sort(inputArr, sortFlags) {
    var _a, _b;
    const runtime = ensurePhpRuntimeState();
    const regularSortAsc = (leftValue, rightValue) => {
      const left = toSortablePrimitive4(leftValue);
      const right = toSortablePrimitive4(rightValue);
      return left > right ? 1 : left < right ? -1 : 0;
    };
    let sorter;
    switch (sortFlags) {
      case "SORT_STRING":
        break;
      case "SORT_LOCALE_STRING": {
        const locale = runtime.locales[i18n_loc_get_default()];
        if (locale == null ? void 0 : locale.sorting) {
          sorter = locale.sorting;
        }
        break;
      }
      case "SORT_NUMERIC":
        sorter = (a, b) => Number(a) - Number(b);
        break;
      case "SORT_REGULAR":
        sorter = regularSortAsc;
        break;
      default:
        sorter = regularSortAsc;
        break;
    }
    const iniVal = String((_b = (_a = runtime.ini["locutus.sortByReference"]) == null ? void 0 : _a.local_value) != null ? _b : "") || "on";
    const sortByReference = iniVal === "on";
    const populateArr = sortByReference ? inputArr : {};
    const values = [];
    for (const [key2, value] of Object.entries(inputArr)) {
      values.push(value);
      if (sortByReference) {
        delete inputArr[key2];
      }
    }
    values.sort(sorter);
    for (const [index, value] of values.entries()) {
      populateArr[index] = value;
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/uasort.js
  function uasort(inputArr, sorter) {
    var _a, _b;
    const valArr = [];
    let k = "";
    let i = 0;
    let sortByReference = false;
    let populateArr = {};
    const normalizedSorter = typeof sorter === "string" ? [this, sorter] : sorter;
    let comparator;
    try {
      const resolved = resolvePhpCallable(normalizedSorter, {
        invalidMessage: "uasort(): Invalid callback",
        missingScopeMessage: (scopeName) => "Object not found: " + scopeName
      });
      comparator = (a, b) => Number(resolved.fn.apply(resolved.scope, [a, b]));
    } catch (_error) {
      return false;
    }
    const runtime = ensurePhpRuntimeState();
    const iniVal = String((_b = (_a = runtime.ini["locutus.sortByReference"]) == null ? void 0 : _a.local_value) != null ? _b : "") || "on";
    sortByReference = iniVal === "on";
    populateArr = sortByReference ? inputArr : populateArr;
    for (k in inputArr) {
      if (inputArr.hasOwnProperty(k)) {
        const value = inputArr[k];
        if (typeof value !== "undefined") {
          valArr.push([k, value]);
        }
        if (sortByReference) {
          delete inputArr[k];
        }
      }
    }
    if (typeof comparator !== "function") {
      return false;
    }
    valArr.sort(function(a, b) {
      return comparator(a[1], b[1]);
    });
    for (i = 0; i < valArr.length; i++) {
      const entry = valArr[i];
      if (!entry) {
        continue;
      }
      populateArr[entry[0]] = entry[1];
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/uksort.js
  function uksort(inputArr, sorter) {
    var _a, _b, _c, _d;
    const tmpArr = {};
    const keys = [];
    let i = 0;
    let k = "";
    let sortByReference = false;
    let populateArr = {};
    let comparator;
    if (sorter) {
      let normalizedSorter;
      if (typeof sorter === "string") {
        if (!this.window) {
          return false;
        }
        normalizedSorter = [this.window, sorter];
      } else if (Array.isArray(sorter)) {
        const [scopeDescriptor, callableDescriptor] = sorter;
        if (typeof callableDescriptor === "undefined") {
          return false;
        }
        const scopeValue = typeof scopeDescriptor === "string" ? (_b = (_a = this.window) == null ? void 0 : _a[scopeDescriptor]) != null ? _b : this[scopeDescriptor] : scopeDescriptor;
        normalizedSorter = [scopeValue, callableDescriptor];
      } else {
        normalizedSorter = sorter;
      }
      try {
        const resolved = resolvePhpCallable(normalizedSorter, {
          invalidMessage: "uksort(): Invalid callback",
          missingScopeMessage: (scopeName) => "Object not found: " + scopeName
        });
        comparator = (a, b) => Number(resolved.fn.apply(resolved.scope, [a, b]));
      } catch (_error) {
        return false;
      }
    }
    for (k in inputArr) {
      if (inputArr.hasOwnProperty(k)) {
        keys.push(k);
      }
    }
    try {
      if (typeof comparator === "function") {
        keys.sort(comparator);
      } else {
        keys.sort();
      }
    } catch (_e) {
      return false;
    }
    const runtime = ensurePhpRuntimeState();
    const iniVal = String((_d = (_c = runtime.ini["locutus.sortByReference"]) == null ? void 0 : _c.local_value) != null ? _d : "") || "on";
    sortByReference = iniVal === "on";
    populateArr = sortByReference ? inputArr : populateArr;
    for (i = 0; i < keys.length; i++) {
      const key2 = keys[i];
      if (key2 === void 0) {
        continue;
      }
      k = key2;
      const value = inputArr[k];
      if (value === void 0) {
        continue;
      }
      tmpArr[k] = value;
      if (sortByReference) {
        delete inputArr[k];
      }
    }
    for (const i2 in tmpArr) {
      if (tmpArr.hasOwnProperty(i2)) {
        const value = tmpArr[i2];
        if (value === void 0) {
          continue;
        }
        populateArr[i2] = value;
      }
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/array/usort.js
  function usort(inputArr, sorter) {
    var _a, _b;
    const valArr = [];
    let k = "";
    let i = 0;
    let sortByReference = false;
    let populateArr = {};
    const normalizedSorter = typeof sorter === "string" ? [this, sorter] : sorter;
    let comparator;
    try {
      const resolved = resolvePhpCallable(normalizedSorter, {
        invalidMessage: "usort(): Invalid callback",
        missingScopeMessage: (scopeName) => "Object not found: " + scopeName
      });
      comparator = (a, b) => Number(resolved.fn.apply(resolved.scope, [a, b]));
    } catch (_error) {
      return false;
    }
    const runtime = ensurePhpRuntimeState();
    const iniVal = String((_b = (_a = runtime.ini["locutus.sortByReference"]) == null ? void 0 : _a.local_value) != null ? _b : "") || "on";
    sortByReference = iniVal === "on";
    populateArr = sortByReference ? inputArr : populateArr;
    for (k in inputArr) {
      if (inputArr.hasOwnProperty(k)) {
        const value = inputArr[k];
        if (typeof value !== "undefined") {
          valArr.push(value);
        }
        if (sortByReference) {
          delete inputArr[k];
        }
      }
    }
    try {
      if (typeof comparator !== "function") {
        return false;
      }
      valArr.sort(comparator);
    } catch (_e) {
      return false;
    }
    for (i = 0; i < valArr.length; i++) {
      const value = valArr[i];
      if (typeof value === "undefined") {
        continue;
      }
      populateArr[i] = value;
    }
    return sortByReference || populateArr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/_helpers/_bc.js
  function createBcLibrary() {
    const digitAt = (value, index) => {
      var _a;
      return (_a = value[index]) != null ? _a : 0;
    };
    const Libbcmath = {
      PLUS: "+",
      MINUS: "-",
      BASE: 10,
      // must be 10 (for now)
      scale: 0,
      // default scale
      /**
       * Basic number structure
       */
      bc_num: function() {
        const value = {
          n_sign: Libbcmath.PLUS,
          // sign
          n_len: 0,
          // (int) The number of digits before the decimal point.
          n_scale: 0,
          // (int) The number of digits after the decimal point.
          // this.n_refs = null; // (int) The number of pointers to this number.
          // this.n_text = null; // ?? Linked list for available list.
          n_value: [],
          // array as value, where 1.23 = [1,2,3]
          toString: function() {
            let r;
            let tmp;
            tmp = value.n_value.join("");
            r = (value.n_sign === Libbcmath.PLUS ? "" : value.n_sign) + tmp.substr(0, value.n_len);
            if (value.n_scale > 0) {
              r += "." + tmp.substr(value.n_len, value.n_scale);
            }
            return r;
          }
        };
        return value;
      },
      /**
       * Base add function
       *
       //  Here is the full add routine that takes care of negative numbers.
       //  N1 is added to N2 and the result placed into RESULT.  SCALE_MIN
       //  is the minimum scale for the result.
       *
       * @param {bc_num} n1
       * @param {bc_num} n2
       * @param {int} scaleMin
       * @return bc_num
       */
      bc_add: function(n1, n2, scaleMin) {
        let sum = Libbcmath.bc_init_num();
        let cmpRes;
        let resScale;
        if (n1.n_sign === n2.n_sign) {
          sum = Libbcmath._bc_do_add(n1, n2, scaleMin);
          sum.n_sign = n1.n_sign;
        } else {
          cmpRes = Libbcmath._bc_do_compare(n1, n2, false, false);
          switch (cmpRes) {
            case -1:
              sum = Libbcmath._bc_do_sub(n2, n1, scaleMin);
              sum.n_sign = n2.n_sign;
              break;
            case 0:
              resScale = Libbcmath.MAX(scaleMin, Libbcmath.MAX(n1.n_scale, n2.n_scale));
              sum = Libbcmath.bc_new_num(1, resScale);
              Libbcmath.memset(sum.n_value, 0, 0, resScale + 1);
              break;
            case 1:
              sum = Libbcmath._bc_do_sub(n1, n2, scaleMin);
              sum.n_sign = n1.n_sign;
          }
        }
        return sum;
      },
      /**
       * This is the "user callable" routine to compare numbers N1 and N2.
       * @param {bc_num} n1
       * @param {bc_num} n2
       * @return int -1, 0, 1  (n1 < n2, ===, n1 > n2)
       */
      bc_compare: function(n1, n2) {
        return Libbcmath._bc_do_compare(n1, n2, true, false);
      },
      _one_mult: function(num, nPtr, size, digit, result, rPtr) {
        let carry;
        let value;
        let nptr;
        let rptr;
        if (digit === 0) {
          Libbcmath.memset(result, 0, 0, size);
        } else {
          if (digit === 1) {
            Libbcmath.memcpy(result, rPtr, num, nPtr, size);
          } else {
            nptr = nPtr + size - 1;
            rptr = rPtr + size - 1;
            carry = 0;
            while (size-- > 0) {
              value = digitAt(num, nptr--) * digit + carry;
              result[rptr--] = value % Libbcmath.BASE;
              carry = Math.floor(value / Libbcmath.BASE);
            }
            if (carry !== 0) {
              result[rptr] = carry;
            }
          }
        }
      },
      bc_divide: function(n1, n2, scale) {
        let qval;
        let num1;
        let num2;
        let ptr1;
        let ptr2;
        let n2ptr;
        let qptr;
        let scale1;
        let val;
        let len1;
        let len2;
        let scale2;
        let qdigits;
        let extra;
        let count2;
        let qdig;
        let qguess;
        let borrow;
        let carry;
        let mval;
        let zero;
        let norm;
        if (Libbcmath.bc_is_zero(n2)) {
          return -1;
        }
        if (Libbcmath.bc_is_zero(n1)) {
          return Libbcmath.bc_new_num(1, scale);
        }
        if (n2.n_scale === 0) {
          if (n2.n_len === 1 && n2.n_value[0] === 1) {
            qval = Libbcmath.bc_new_num(n1.n_len, scale);
            qval.n_sign = n1.n_sign === n2.n_sign ? Libbcmath.PLUS : Libbcmath.MINUS;
            Libbcmath.memset(qval.n_value, n1.n_len, 0, scale);
            Libbcmath.memcpy(qval.n_value, 0, n1.n_value, 0, n1.n_len + Libbcmath.MIN(n1.n_scale, scale));
          }
        }
        scale2 = n2.n_scale;
        n2ptr = n2.n_len + scale2 - 1;
        while (scale2 > 0 && n2.n_value[n2ptr--] === 0) {
          scale2--;
        }
        len1 = n1.n_len + scale2;
        scale1 = n1.n_scale - scale2;
        if (scale1 < scale) {
          extra = scale - scale1;
        } else {
          extra = 0;
        }
        num1 = Libbcmath.safe_emalloc(1, n1.n_len + n1.n_scale, extra + 2);
        if (num1 === null) {
          Libbcmath.bc_out_of_memory();
        }
        Libbcmath.memset(num1, 0, 0, n1.n_len + n1.n_scale + extra + 2);
        Libbcmath.memcpy(num1, 1, n1.n_value, 0, n1.n_len + n1.n_scale);
        len2 = n2.n_len + scale2;
        num2 = Libbcmath.safe_emalloc(1, len2, 1);
        if (num2 === null) {
          Libbcmath.bc_out_of_memory();
        }
        Libbcmath.memcpy(num2, 0, n2.n_value, 0, len2);
        num2[len2] = 0;
        n2ptr = 0;
        while (num2[n2ptr] === 0) {
          n2ptr++;
          len2--;
        }
        if (len2 > len1 + scale) {
          qdigits = scale + 1;
          zero = true;
        } else {
          zero = false;
          if (len2 > len1) {
            qdigits = scale + 1;
          } else {
            qdigits = len1 - len2 + scale + 1;
          }
        }
        qval = Libbcmath.bc_new_num(qdigits - scale, scale);
        Libbcmath.memset(qval.n_value, 0, 0, qdigits);
        mval = Libbcmath.safe_emalloc(1, len2, 1);
        if (mval === null) {
          Libbcmath.bc_out_of_memory();
        }
        if (!zero) {
          norm = Math.floor(10 / (digitAt(n2.n_value, n2ptr) + 1));
          if (norm !== 1) {
            Libbcmath._one_mult(num1, 0, len1 + scale1 + extra + 1, norm, num1, 0);
            Libbcmath._one_mult(n2.n_value, n2ptr, len2, norm, n2.n_value, n2ptr);
          }
          qdig = 0;
          if (len2 > len1) {
            qptr = len2 - len1;
          } else {
            qptr = 0;
          }
          while (qdig <= len1 + scale - len2) {
            if (n2.n_value[n2ptr] === num1[qdig]) {
              qguess = 9;
            } else {
              qguess = Math.floor((digitAt(num1, qdig) * 10 + digitAt(num1, qdig + 1)) / digitAt(n2.n_value, n2ptr));
            }
            if (digitAt(n2.n_value, n2ptr + 1) * qguess > (digitAt(num1, qdig) * 10 + digitAt(num1, qdig + 1) - digitAt(n2.n_value, n2ptr) * qguess) * 10 + digitAt(num1, qdig + 2)) {
              qguess--;
              if (digitAt(n2.n_value, n2ptr + 1) * qguess > (digitAt(num1, qdig) * 10 + digitAt(num1, qdig + 1) - digitAt(n2.n_value, n2ptr) * qguess) * 10 + digitAt(num1, qdig + 2)) {
                qguess--;
              }
            }
            borrow = 0;
            if (qguess !== 0) {
              mval[0] = 0;
              Libbcmath._one_mult(n2.n_value, n2ptr, len2, qguess, mval, 1);
              ptr1 = qdig + len2;
              ptr2 = len2;
              for (count2 = 0; count2 < len2 + 1; count2++) {
                if (ptr2 < 0) {
                  val = digitAt(num1, ptr1) - 0 - borrow;
                } else {
                  val = digitAt(num1, ptr1) - digitAt(mval, ptr2--) - borrow;
                }
                if (val < 0) {
                  val += 10;
                  borrow = 1;
                } else {
                  borrow = 0;
                }
                num1[ptr1--] = val;
              }
            }
            if (borrow === 1) {
              qguess--;
              ptr1 = qdig + len2;
              ptr2 = len2 - 1;
              carry = 0;
              for (count2 = 0; count2 < len2; count2++) {
                if (ptr2 < 0) {
                  val = digitAt(num1, ptr1) + 0 + carry;
                } else {
                  val = digitAt(num1, ptr1) + digitAt(n2.n_value, ptr2--) + carry;
                }
                if (val > 9) {
                  val -= 10;
                  carry = 1;
                } else {
                  carry = 0;
                }
                num1[ptr1--] = val;
              }
              if (carry === 1) {
                num1[ptr1] = (digitAt(num1, ptr1) + 1) % 10;
              }
            }
            qval.n_value[qptr++] = qguess;
            qdig++;
          }
        }
        qval.n_sign = n1.n_sign === n2.n_sign ? Libbcmath.PLUS : Libbcmath.MINUS;
        if (Libbcmath.bc_is_zero(qval)) {
          qval.n_sign = Libbcmath.PLUS;
        }
        Libbcmath._bc_rm_leading_zeros(qval);
        return qval;
      },
      MUL_BASE_DIGITS: 80,
      MUL_SMALL_DIGITS: 80 / 4,
      // #define MUL_SMALL_DIGITS mul_base_digits/4
      /* The multiply routine.  N2 times N1 is put int PROD with the scale of
      the result being MIN(N2 scale+N1 scale, MAX (SCALE, N2 scale, N1 scale)).
      */
      /**
       * @param n1 bc_num
       * @param n2 bc_num
       * @param scale [int] optional
       */
      bc_multiply: function(n1, n2, scale) {
        let pval;
        let len1;
        let len2;
        let fullScale;
        let prodScale;
        len1 = n1.n_len + n1.n_scale;
        len2 = n2.n_len + n2.n_scale;
        fullScale = n1.n_scale + n2.n_scale;
        prodScale = Libbcmath.MIN(fullScale, Libbcmath.MAX(scale, Libbcmath.MAX(n1.n_scale, n2.n_scale)));
        pval = Libbcmath._bc_rec_mul(n1, len1, n2, len2, fullScale);
        pval.n_sign = n1.n_sign === n2.n_sign ? Libbcmath.PLUS : Libbcmath.MINUS;
        pval.n_len = len2 + len1 + 1 - fullScale;
        pval.n_scale = prodScale;
        Libbcmath._bc_rm_leading_zeros(pval);
        if (Libbcmath.bc_is_zero(pval)) {
          pval.n_sign = Libbcmath.PLUS;
        }
        return pval;
      },
      new_sub_num: function(length, scale, value, ptr = 0) {
        const temp = Libbcmath.bc_num();
        temp.n_sign = Libbcmath.PLUS;
        temp.n_len = length;
        temp.n_scale = scale;
        temp.n_value = Libbcmath.safe_emalloc(1, length + scale, 0);
        Libbcmath.memcpy(temp.n_value, 0, value, ptr, length + scale);
        return temp;
      },
      _bc_simp_mul: function(n1, n1len, n2, n2len, fullScale) {
        let prod;
        let n1ptr;
        let n2ptr;
        let pvptr;
        let n1end;
        let n2end;
        let indx;
        let sum;
        let prodlen;
        prodlen = n1len + n2len + 1;
        prod = Libbcmath.bc_new_num(prodlen, 0);
        n1end = n1len - 1;
        n2end = n2len - 1;
        pvptr = prodlen - 1;
        sum = 0;
        for (indx = 0; indx < prodlen - 1; indx++) {
          n1ptr = n1end - Libbcmath.MAX(0, indx - n2len + 1);
          n2ptr = n2end - Libbcmath.MIN(indx, n2len - 1);
          while (n1ptr >= 0 && n2ptr <= n2end) {
            sum += digitAt(n1.n_value, n1ptr--) * digitAt(n2.n_value, n2ptr++);
          }
          prod.n_value[pvptr--] = Math.floor(sum % Libbcmath.BASE);
          sum = Math.floor(sum / Libbcmath.BASE);
        }
        prod.n_value[pvptr] = sum;
        return prod;
      },
      /* A special adder/subtractor for the recursive divide and conquer
         multiply algorithm.  Note: if sub is called, accum must
         be larger that what is being subtracted.  Also, accum and val
         must have n_scale = 0.  (e.g. they must look like integers. *) */
      _bc_shift_addsub: function(accum, val, shift, sub) {
        let accp;
        let valp;
        let count2;
        let carry;
        count2 = val.n_len;
        if (val.n_value[0] === 0) {
          count2--;
        }
        if (accum.n_len + accum.n_scale < shift + count2) {
          throw new Error("len + scale < shift + count");
        }
        accp = accum.n_len + accum.n_scale - shift - 1;
        valp = val.n_len - 1;
        carry = 0;
        if (sub) {
          while (count2--) {
            accum.n_value[accp] = digitAt(accum.n_value, accp) - digitAt(val.n_value, valp--) - carry;
            if (digitAt(accum.n_value, accp) < 0) {
              carry = 1;
              accum.n_value[accp] = digitAt(accum.n_value, accp) + Libbcmath.BASE;
              accp--;
            } else {
              carry = 0;
              accp--;
            }
          }
          while (carry) {
            accum.n_value[accp] = digitAt(accum.n_value, accp) - carry;
            if (digitAt(accum.n_value, accp) < 0) {
              accum.n_value[accp] = digitAt(accum.n_value, accp) + Libbcmath.BASE;
              accp--;
            } else {
              carry = 0;
            }
          }
        } else {
          while (count2--) {
            accum.n_value[accp] = digitAt(accum.n_value, accp) + digitAt(val.n_value, valp--) + carry;
            if (digitAt(accum.n_value, accp) > Libbcmath.BASE - 1) {
              carry = 1;
              accum.n_value[accp] = digitAt(accum.n_value, accp) - Libbcmath.BASE;
              accp--;
            } else {
              carry = 0;
              accp--;
            }
          }
          while (carry) {
            accum.n_value[accp] = digitAt(accum.n_value, accp) + carry;
            if (digitAt(accum.n_value, accp) > Libbcmath.BASE - 1) {
              accum.n_value[accp] = digitAt(accum.n_value, accp) - Libbcmath.BASE;
              accp--;
            } else {
              carry = 0;
            }
          }
        }
        return true;
      },
      /* Recursive divide and conquer multiply algorithm.
             based on
             Let u = u0 + u1*(b^n)
             Let v = v0 + v1*(b^n)
             Then uv = (B^2n+B^n)*u1*v1 + B^n*(u1-u0)*(v0-v1) + (B^n+1)*u0*v0
      
             B is the base of storage, number of digits in u1,u0 close to equal.
          */
      _bc_rec_mul: function(u, ulen, v, vlen, fullScale) {
        let prod;
        let u0;
        let u1;
        let v0;
        let v1;
        let m1 = Libbcmath.bc_init_num();
        let m2 = Libbcmath.bc_init_num();
        let m3 = Libbcmath.bc_init_num();
        let d1 = Libbcmath.bc_init_num();
        let d2 = Libbcmath.bc_init_num();
        let n;
        let prodlen;
        let m1zero;
        let d1len;
        let d2len;
        if (ulen + vlen < Libbcmath.MUL_BASE_DIGITS || ulen < Libbcmath.MUL_SMALL_DIGITS || vlen < Libbcmath.MUL_SMALL_DIGITS) {
          return Libbcmath._bc_simp_mul(u, ulen, v, vlen, fullScale);
        }
        n = Math.floor((Libbcmath.MAX(ulen, vlen) + 1) / 2);
        if (ulen < n) {
          u1 = Libbcmath.bc_init_num();
          u0 = Libbcmath.new_sub_num(ulen, 0, u.n_value);
        } else {
          u1 = Libbcmath.new_sub_num(ulen - n, 0, u.n_value);
          u0 = Libbcmath.new_sub_num(n, 0, u.n_value, ulen - n);
        }
        if (vlen < n) {
          v1 = Libbcmath.bc_init_num();
          v0 = Libbcmath.new_sub_num(vlen, 0, v.n_value);
        } else {
          v1 = Libbcmath.new_sub_num(vlen - n, 0, v.n_value);
          v0 = Libbcmath.new_sub_num(n, 0, v.n_value, vlen - n);
        }
        Libbcmath._bc_rm_leading_zeros(u1);
        Libbcmath._bc_rm_leading_zeros(u0);
        Libbcmath._bc_rm_leading_zeros(v1);
        Libbcmath._bc_rm_leading_zeros(v0);
        m1zero = Libbcmath.bc_is_zero(u1) || Libbcmath.bc_is_zero(v1);
        d1 = Libbcmath.bc_init_num();
        d2 = Libbcmath.bc_init_num();
        d1 = Libbcmath.bc_sub(u1, u0, 0);
        d1len = d1.n_len;
        d2 = Libbcmath.bc_sub(v0, v1, 0);
        d2len = d2.n_len;
        if (m1zero) {
          m1 = Libbcmath.bc_init_num();
        } else {
          m1 = Libbcmath._bc_rec_mul(u1, u1.n_len, v1, v1.n_len, 0);
        }
        if (Libbcmath.bc_is_zero(d1) || Libbcmath.bc_is_zero(d2)) {
          m2 = Libbcmath.bc_init_num();
        } else {
          m2 = Libbcmath._bc_rec_mul(d1, d1len, d2, d2len, 0);
        }
        if (Libbcmath.bc_is_zero(u0) || Libbcmath.bc_is_zero(v0)) {
          m3 = Libbcmath.bc_init_num();
        } else {
          m3 = Libbcmath._bc_rec_mul(u0, u0.n_len, v0, v0.n_len, 0);
        }
        prodlen = ulen + vlen + 1;
        prod = Libbcmath.bc_new_num(prodlen, 0);
        if (!m1zero) {
          Libbcmath._bc_shift_addsub(prod, m1, 2 * n, 0);
          Libbcmath._bc_shift_addsub(prod, m1, n, 0);
        }
        Libbcmath._bc_shift_addsub(prod, m3, n, 0);
        Libbcmath._bc_shift_addsub(prod, m3, 0, 0);
        Libbcmath._bc_shift_addsub(prod, m2, n, d1.n_sign !== d2.n_sign);
        return prod;
      },
      /**
       *
       * @param {bc_num} n1
       * @param {bc_num} n2
       * @param {boolean} useSign
       * @param {boolean} ignoreLast
       * @return -1, 0, 1 (see bc_compare)
       */
      _bc_do_compare: function(n1, n2, useSign, ignoreLast) {
        let n1ptr;
        let n2ptr;
        let count2;
        if (useSign && n1.n_sign !== n2.n_sign) {
          if (n1.n_sign === Libbcmath.PLUS) {
            return 1;
          } else {
            return -1;
          }
        }
        if (n1.n_len !== n2.n_len) {
          if (n1.n_len > n2.n_len) {
            if (!useSign || n1.n_sign === Libbcmath.PLUS) {
              return 1;
            } else {
              return -1;
            }
          } else {
            if (!useSign || n1.n_sign === Libbcmath.PLUS) {
              return -1;
            } else {
              return 1;
            }
          }
        }
        count2 = n1.n_len + Math.min(n1.n_scale, n2.n_scale);
        n1ptr = 0;
        n2ptr = 0;
        while (count2 > 0 && n1.n_value[n1ptr] === n2.n_value[n2ptr]) {
          n1ptr++;
          n2ptr++;
          count2--;
        }
        if (ignoreLast && count2 === 1 && n1.n_scale === n2.n_scale) {
          return 0;
        }
        if (count2 !== 0) {
          if (digitAt(n1.n_value, n1ptr) > digitAt(n2.n_value, n2ptr)) {
            if (!useSign || n1.n_sign === Libbcmath.PLUS) {
              return 1;
            } else {
              return -1;
            }
          } else {
            if (!useSign || n1.n_sign === Libbcmath.PLUS) {
              return -1;
            } else {
              return 1;
            }
          }
        }
        if (n1.n_scale !== n2.n_scale) {
          if (n1.n_scale > n2.n_scale) {
            for (count2 = n1.n_scale - n2.n_scale; count2 > 0; count2--) {
              if (digitAt(n1.n_value, n1ptr++) !== 0) {
                if (!useSign || n1.n_sign === Libbcmath.PLUS) {
                  return 1;
                } else {
                  return -1;
                }
              }
            }
          } else {
            for (count2 = n2.n_scale - n1.n_scale; count2 > 0; count2--) {
              if (digitAt(n2.n_value, n2ptr++) !== 0) {
                if (!useSign || n1.n_sign === Libbcmath.PLUS) {
                  return -1;
                } else {
                  return 1;
                }
              }
            }
          }
        }
        return 0;
      },
      /* Here is the full subtract routine that takes care of negative numbers.
      N2 is subtracted from N1 and the result placed in RESULT.  SCALE_MIN
      is the minimum scale for the result. */
      bc_sub: function(n1, n2, scaleMin) {
        let diff = Libbcmath.bc_init_num();
        let cmpRes;
        let resScale;
        if (n1.n_sign !== n2.n_sign) {
          diff = Libbcmath._bc_do_add(n1, n2, scaleMin);
          diff.n_sign = n1.n_sign;
        } else {
          cmpRes = Libbcmath._bc_do_compare(n1, n2, false, false);
          switch (cmpRes) {
            case -1:
              diff = Libbcmath._bc_do_sub(n2, n1, scaleMin);
              diff.n_sign = n2.n_sign === Libbcmath.PLUS ? Libbcmath.MINUS : Libbcmath.PLUS;
              break;
            case 0:
              resScale = Libbcmath.MAX(scaleMin, Libbcmath.MAX(n1.n_scale, n2.n_scale));
              diff = Libbcmath.bc_new_num(1, resScale);
              Libbcmath.memset(diff.n_value, 0, 0, resScale + 1);
              break;
            case 1:
              diff = Libbcmath._bc_do_sub(n1, n2, scaleMin);
              diff.n_sign = n1.n_sign;
              break;
          }
        }
        return diff;
      },
      _bc_do_add: function(n1, n2, scaleMin) {
        let sum;
        let sumScale;
        let sumDigits;
        let n1ptr;
        let n2ptr;
        let sumptr;
        let carry;
        let n1bytes;
        let n2bytes;
        let tmp;
        sumScale = Libbcmath.MAX(n1.n_scale, n2.n_scale);
        sumDigits = Libbcmath.MAX(n1.n_len, n2.n_len) + 1;
        sum = Libbcmath.bc_new_num(sumDigits, Libbcmath.MAX(sumScale, scaleMin));
        n1bytes = n1.n_scale;
        n2bytes = n2.n_scale;
        n1ptr = n1.n_len + n1bytes - 1;
        n2ptr = n2.n_len + n2bytes - 1;
        sumptr = sumScale + sumDigits - 1;
        if (n1bytes !== n2bytes) {
          if (n1bytes > n2bytes) {
            while (n1bytes > n2bytes) {
              sum.n_value[sumptr--] = digitAt(n1.n_value, n1ptr--);
              n1bytes--;
            }
          } else {
            while (n2bytes > n1bytes) {
              sum.n_value[sumptr--] = digitAt(n2.n_value, n2ptr--);
              n2bytes--;
            }
          }
        }
        n1bytes += n1.n_len;
        n2bytes += n2.n_len;
        carry = 0;
        while (n1bytes > 0 && n2bytes > 0) {
          tmp = digitAt(n1.n_value, n1ptr--) + digitAt(n2.n_value, n2ptr--) + carry;
          if (tmp >= Libbcmath.BASE) {
            carry = 1;
            tmp -= Libbcmath.BASE;
          } else {
            carry = 0;
          }
          sum.n_value[sumptr] = tmp;
          sumptr--;
          n1bytes--;
          n2bytes--;
        }
        if (n1bytes === 0) {
          while (n2bytes-- > 0) {
            tmp = digitAt(n2.n_value, n2ptr--) + carry;
            if (tmp >= Libbcmath.BASE) {
              carry = 1;
              tmp -= Libbcmath.BASE;
            } else {
              carry = 0;
            }
            sum.n_value[sumptr--] = tmp;
          }
        } else {
          while (n1bytes-- > 0) {
            tmp = digitAt(n1.n_value, n1ptr--) + carry;
            if (tmp >= Libbcmath.BASE) {
              carry = 1;
              tmp -= Libbcmath.BASE;
            } else {
              carry = 0;
            }
            sum.n_value[sumptr--] = tmp;
          }
        }
        if (carry === 1) {
          sum.n_value[sumptr] = digitAt(sum.n_value, sumptr) + 1;
        }
        Libbcmath._bc_rm_leading_zeros(sum);
        return sum;
      },
      /**
       * Perform a subtraction
       *
       * Perform subtraction: N2 is subtracted from N1 and the value is
       *  returned.  The signs of N1 and N2 are ignored.  Also, N1 is
       *  assumed to be larger than N2.  SCALE_MIN is the minimum scale
       *  of the result.
       *
       * Basic school maths says to subtract 2 numbers..
       * 1. make them the same length, the decimal places, and the integer part
       * 2. start from the right and subtract the two numbers from each other
       * 3. if the sum of the 2 numbers < 0, carry -1 to the next set and add 10
       * (ie 18 > carry 1 becomes 8). thus 0.9 + 0.9 = 1.8
       *
       * @param {bc_num} n1
       * @param {bc_num} n2
       * @param {int} scaleMin
       * @return bc_num
       */
      _bc_do_sub: function(n1, n2, scaleMin) {
        let diff;
        let diffScale;
        let diffLen;
        let minScale;
        let minLen;
        let n1ptr;
        let n2ptr;
        let diffptr;
        let borrow;
        let count2;
        let val;
        diffLen = Libbcmath.MAX(n1.n_len, n2.n_len);
        diffScale = Libbcmath.MAX(n1.n_scale, n2.n_scale);
        minLen = Libbcmath.MIN(n1.n_len, n2.n_len);
        minScale = Libbcmath.MIN(n1.n_scale, n2.n_scale);
        diff = Libbcmath.bc_new_num(diffLen, Libbcmath.MAX(diffScale, scaleMin));
        n1ptr = n1.n_len + n1.n_scale - 1;
        n2ptr = n2.n_len + n2.n_scale - 1;
        diffptr = diffLen + diffScale - 1;
        borrow = 0;
        if (n1.n_scale !== minScale) {
          for (count2 = n1.n_scale - minScale; count2 > 0; count2--) {
            diff.n_value[diffptr--] = digitAt(n1.n_value, n1ptr--);
          }
        } else {
          for (count2 = n2.n_scale - minScale; count2 > 0; count2--) {
            val = 0 - digitAt(n2.n_value, n2ptr--) - borrow;
            if (val < 0) {
              val += Libbcmath.BASE;
              borrow = 1;
            } else {
              borrow = 0;
            }
            diff.n_value[diffptr--] = val;
          }
        }
        for (count2 = 0; count2 < minLen + minScale; count2++) {
          val = digitAt(n1.n_value, n1ptr--) - digitAt(n2.n_value, n2ptr--) - borrow;
          if (val < 0) {
            val += Libbcmath.BASE;
            borrow = 1;
          } else {
            borrow = 0;
          }
          diff.n_value[diffptr--] = val;
        }
        if (diffLen !== minLen) {
          for (count2 = diffLen - minLen; count2 > 0; count2--) {
            val = digitAt(n1.n_value, n1ptr--) - borrow;
            if (val < 0) {
              val += Libbcmath.BASE;
              borrow = 1;
            } else {
              borrow = 0;
            }
            diff.n_value[diffptr--] = val;
          }
        }
        Libbcmath._bc_rm_leading_zeros(diff);
        return diff;
      },
      /**
       *
       * @param {int} length
       * @param {int} scale
       * @return bc_num
       */
      bc_new_num: function(length, scale) {
        let temp;
        temp = Libbcmath.bc_num();
        temp.n_sign = Libbcmath.PLUS;
        temp.n_len = length;
        temp.n_scale = scale;
        temp.n_value = Libbcmath.safe_emalloc(1, length + scale, 0);
        Libbcmath.memset(temp.n_value, 0, 0, length + scale);
        return temp;
      },
      safe_emalloc: function(size, len, extra) {
        return new Array(size * len + extra);
      },
      /**
       * Create a new number
       */
      bc_init_num: function() {
        return Libbcmath.bc_new_num(1, 0);
      },
      _bc_rm_leading_zeros: function(num) {
        while (num.n_value[0] === 0 && num.n_len > 1) {
          num.n_value.shift();
          num.n_len--;
        }
      },
      /**
       * Convert to bc_num detecting scale
       */
      php_str2num: function(str) {
        let p;
        p = str.indexOf(".");
        if (p === -1) {
          return Libbcmath.bc_str2num(str, 0);
        } else {
          return Libbcmath.bc_str2num(str, str.length - p);
        }
      },
      CH_VAL: function(c) {
        return Number(c) - 0;
      },
      BCD_CHAR: function(d) {
        return String(d) + "0";
      },
      isdigit: function(c) {
        return isNaN(parseInt(c, 10));
      },
      bc_str2num: function(strIn, scale) {
        var _a, _b, _c, _d;
        let str;
        let num;
        let ptr;
        let digits;
        let strscale;
        let zeroInt;
        let nptr;
        str = strIn.split("");
        ptr = 0;
        digits = 0;
        strscale = 0;
        zeroInt = false;
        if (str[ptr] === "+" || str[ptr] === "-") {
          ptr++;
        }
        while (str[ptr] === "0") {
          ptr++;
        }
        while (str[ptr] !== void 0 && /\d/.test((_a = str[ptr]) != null ? _a : "")) {
          ptr++;
          digits++;
        }
        if (str[ptr] === ".") {
          ptr++;
        }
        while (str[ptr] !== void 0 && /\d/.test((_b = str[ptr]) != null ? _b : "")) {
          ptr++;
          strscale++;
        }
        if (str[ptr] || digits + strscale === 0) {
          return Libbcmath.bc_init_num();
        }
        strscale = Libbcmath.MIN(strscale, scale);
        if (digits === 0) {
          zeroInt = true;
          digits = 1;
        }
        num = Libbcmath.bc_new_num(digits, strscale);
        ptr = 0;
        if (str[ptr] === "-") {
          num.n_sign = Libbcmath.MINUS;
          ptr++;
        } else {
          num.n_sign = Libbcmath.PLUS;
          if (str[ptr] === "+") {
            ptr++;
          }
        }
        while (str[ptr] === "0") {
          ptr++;
        }
        nptr = 0;
        if (zeroInt) {
          num.n_value[nptr++] = 0;
          digits = 0;
        }
        for (; digits > 0; digits--) {
          num.n_value[nptr++] = Libbcmath.CH_VAL((_c = str[ptr++]) != null ? _c : "0");
        }
        if (strscale > 0) {
          ptr++;
          for (; strscale > 0; strscale--) {
            num.n_value[nptr++] = Libbcmath.CH_VAL((_d = str[ptr++]) != null ? _d : "0");
          }
        }
        return num;
      },
      cint: function(v) {
        if (typeof v === "undefined") {
          v = 0;
        }
        let x = Number.parseInt(String(v), 10);
        if (isNaN(x)) {
          x = 0;
        }
        return x;
      },
      /**
       * Basic min function
       * @param {int} a
       * @param {int} b
       */
      MIN: function(a, b) {
        return a > b ? b : a;
      },
      /**
       * Basic max function
       * @param {int} a
       * @param {int} b
       */
      MAX: function(a, b) {
        return a > b ? a : b;
      },
      /**
       * Basic odd function
       * @param {int} a
       */
      ODD: function(a) {
        return a & 1;
      },
      /**
       * replicate c function
       * @param {array} r     return (by reference)
       * @param {int} ptr
       * @param {string} chr    char to fill
       * @param {int} len       length to fill
       */
      memset: function(r, ptr, chr2, len) {
        let i;
        for (i = 0; i < len; i++) {
          r[ptr + i] = chr2;
        }
      },
      /**
       * Replacement c function
       * Obviously can't work like c does, so we've added an "offset"
       * param so you could do memcpy(dest+1, src, len) as memcpy(dest, 1, src, len)
       * Also only works on arrays
       */
      memcpy: function(dest, ptr, src, srcptr, len) {
        var _a;
        let i;
        for (i = 0; i < len; i++) {
          dest[ptr + i] = (_a = src[srcptr + i]) != null ? _a : 0;
        }
        return true;
      },
      /**
       * Determine if the number specified is zero or not
       * @param {bc_num} num    number to check
       * @return boolean      true when zero, false when not zero.
       */
      bc_is_zero: function(num) {
        let count2;
        let nptr;
        count2 = num.n_len + num.n_scale;
        nptr = 0;
        while (count2 > 0 && num.n_value[nptr++] === 0) {
          count2--;
        }
        if (count2 !== 0) {
          return false;
        } else {
          return true;
        }
      },
      bc_out_of_memory: function() {
        throw new Error("(BC) Out of memory");
      }
    };
    return Libbcmath;
  }
  function isBcLibrary(value) {
    return typeof value === "object" && value !== null && "bc_add" in value && "scale" in value;
  }
  function _bc() {
    const existing = getPhpRuntimeEntry("bcMathLib");
    if (isBcLibrary(existing)) {
      return existing;
    }
    const library = createBcLibrary();
    setPhpRuntimeEntry("bcMathLib", library);
    return library;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/bc/bcadd.js
  function bcadd(leftOperand, rightOperand, scale) {
    const libbcmath = _bc();
    let first;
    let second;
    let result;
    if (typeof scale === "undefined") {
      scale = libbcmath.scale;
    }
    scale = scale < 0 ? 0 : scale;
    first = libbcmath.bc_init_num();
    second = libbcmath.bc_init_num();
    result = libbcmath.bc_init_num();
    first = libbcmath.php_str2num(leftOperand.toString());
    second = libbcmath.php_str2num(rightOperand.toString());
    result = libbcmath.bc_add(first, second, scale);
    if (result.n_scale > scale) {
      result.n_scale = scale;
    }
    return result.toString();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/bc/bccomp.js
  function bccomp(leftOperand, rightOperand, scale) {
    const libbcmath = _bc();
    if (typeof scale === "undefined") {
      scale = libbcmath.scale;
    }
    scale = scale < 0 ? 0 : scale;
    let first = libbcmath.bc_init_num();
    let second = libbcmath.bc_init_num();
    first = libbcmath.bc_str2num(leftOperand.toString(), scale);
    second = libbcmath.bc_str2num(rightOperand.toString(), scale);
    return libbcmath.bc_compare(first, second);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/bc/bcdiv.js
  function bcdiv(leftOperand, rightOperand, scale) {
    const libbcmath = _bc();
    if (typeof scale === "undefined") {
      scale = libbcmath.scale;
    }
    scale = scale < 0 ? 0 : scale;
    const first = libbcmath.php_str2num(leftOperand.toString());
    const second = libbcmath.php_str2num(rightOperand.toString());
    const result = libbcmath.bc_divide(first, second, scale);
    if (result === -1) {
      throw new Error("(BC) Division by zero");
    }
    if (result.n_scale > scale) {
      result.n_scale = scale;
    }
    return result.toString();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/bc/bcmul.js
  function bcmul(leftOperand, rightOperand, scale) {
    const libbcmath = _bc();
    let first;
    let second;
    let result;
    if (typeof scale === "undefined") {
      scale = libbcmath.scale;
    }
    scale = scale < 0 ? 0 : scale;
    first = libbcmath.bc_init_num();
    second = libbcmath.bc_init_num();
    result = libbcmath.bc_init_num();
    first = libbcmath.php_str2num(leftOperand.toString());
    second = libbcmath.php_str2num(rightOperand.toString());
    result = libbcmath.bc_multiply(first, second, scale);
    if (result.n_scale > scale) {
      result.n_scale = scale;
    }
    return result.toString();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/bc/bcround.js
  function bcround(val, precision) {
    var _a;
    const libbcmath = _bc();
    let temp;
    let result;
    let digit;
    let rightOperand;
    temp = libbcmath.bc_init_num();
    temp = libbcmath.php_str2num(val.toString());
    if (precision >= temp.n_scale) {
      while (temp.n_scale < precision) {
        temp.n_value[temp.n_len + temp.n_scale] = 0;
        temp.n_scale++;
      }
      return temp.toString();
    }
    digit = (_a = temp.n_value[temp.n_len + precision]) != null ? _a : 0;
    rightOperand = libbcmath.bc_init_num();
    rightOperand = libbcmath.bc_new_num(1, precision);
    if (digit >= 5) {
      rightOperand.n_value[rightOperand.n_len + rightOperand.n_scale - 1] = 1;
      if (temp.n_sign === libbcmath.MINUS) {
        rightOperand.n_sign = libbcmath.MINUS;
      }
      result = libbcmath.bc_add(temp, rightOperand, precision);
    } else {
      result = temp;
    }
    if (result.n_scale > precision) {
      result.n_scale = precision;
    }
    return result.toString();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/bc/bcscale.js
  function bcscale(scale) {
    const libbcmath = _bc();
    const oldScale = libbcmath.scale;
    if (scale == null) {
      return oldScale;
    }
    const parsedScale = Number.parseInt(String(scale), 10);
    if (Number.isNaN(parsedScale)) {
      return false;
    }
    if (parsedScale < 0) {
      return false;
    }
    libbcmath.scale = parsedScale;
    return oldScale;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/bc/bcsub.js
  function bcsub(leftOperand, rightOperand, scale) {
    const libbcmath = _bc();
    let first;
    let second;
    let result;
    if (typeof scale === "undefined") {
      scale = libbcmath.scale;
    }
    scale = scale < 0 ? 0 : scale;
    first = libbcmath.bc_init_num();
    second = libbcmath.bc_init_num();
    result = libbcmath.bc_init_num();
    first = libbcmath.php_str2num(leftOperand.toString());
    second = libbcmath.php_str2num(rightOperand.toString());
    result = libbcmath.bc_sub(first, second, scale);
    if (result.n_scale > scale) {
      result.n_scale = scale;
    }
    return result.toString();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/_helpers/_ctypePattern.js
  var defaultCtypePatterns = {
    an: /^[A-Za-z\d]+$/g,
    al: /^[A-Za-z]+$/g,
    // biome-ignore lint/suspicious/noControlCharactersInRegex: intentional for LC_CTYPE control character class
    ct: /^[\u0000-\u001F\u007F]+$/g,
    dg: /^[\d]+$/g,
    gr: /^[\u0021-\u007E]+$/g,
    lw: /^[a-z]+$/g,
    pr: /^[\u0020-\u007E]+$/g,
    pu: /^[\u0021-\u002F\u003A-\u0040\u005B-\u0060\u007B-\u007E]+$/g,
    sp: /^[\f\n\r\t\v ]+$/g,
    up: /^[A-Z]+$/g,
    xd: /^[A-Fa-f\d]+$/g
  };
  function getCtypePattern(key2) {
    const ctypeGroup = getPhpLocaleGroup("LC_CTYPE", "LC_CTYPE");
    if (!ctypeGroup) {
      const fallbackPattern2 = defaultCtypePatterns[key2];
      return fallbackPattern2 ? new RegExp(fallbackPattern2) : void 0;
    }
    const pattern = ctypeGroup[key2];
    if (pattern instanceof RegExp) {
      return new RegExp(pattern);
    }
    const fallbackPattern = defaultCtypePatterns[key2];
    return fallbackPattern ? new RegExp(fallbackPattern) : void 0;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/info/getenv.js
  function getenv(varname) {
    const processValue = getPhpGlobalEntry("process");
    const hasProcessLike = typeof processValue !== "undefined";
    if (hasProcessLike) {
      return false;
    }
    if (typeof processValue !== "object" || processValue === null) {
      return false;
    }
    const envValue = getPhpObjectEntry(processValue, "env");
    if (typeof envValue !== "object" || envValue === null) {
      return false;
    }
    const envEntry = getPhpObjectEntry(envValue, varname);
    return typeof envEntry === "string" && envEntry.length > 0 ? envEntry : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/setlocale.js
  var isLocaleDefinitionMap = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
  var isLocaleCategoryMap = (value) => isPhpAssocObject(value) && typeof value.LC_COLLATE === "string" && typeof value.LC_CTYPE === "string" && typeof value.LC_MONETARY === "string" && typeof value.LC_NUMERIC === "string" && typeof value.LC_TIME === "string" && typeof value.LC_MESSAGES === "string";
  function copyValue(orig) {
    if (orig instanceof RegExp) {
      return new RegExp(orig);
    }
    if (orig instanceof Date) {
      return new Date(orig);
    }
    if (Array.isArray(orig)) {
      return orig.map((item) => copyValue(item));
    }
    if (orig !== null && typeof orig === "object") {
      const newObj = {};
      for (const [key2, value] of Object.entries(orig)) {
        newObj[key2] = value !== null && typeof value === "object" ? copyValue(value) : value;
      }
      return newObj;
    }
    return orig;
  }
  function setlocale(category, locale) {
    var _a, _b, _c;
    const cats = [];
    let i = 0;
    const _nplurals2a = function(n) {
      return n !== 1 ? 1 : 0;
    };
    const _nplurals2b = function(n) {
      return n > 1 ? 1 : 0;
    };
    const localesValue = getPhpRuntimeEntry("locales");
    let locales = isLocaleDefinitionMap(localesValue) ? localesValue : {};
    if (localesValue !== locales) {
      setPhpRuntimeEntry("locales", locales);
    }
    if (!((_b = (_a = locales.fr_CA) == null ? void 0 : _a.LC_TIME) == null ? void 0 : _b.x)) {
      locales = {};
      setPhpRuntimeEntry("locales", locales);
      locales.en = {
        LC_COLLATE: function(str1, str2) {
          return str1 === str2 ? 0 : str1 > str2 ? 1 : -1;
        },
        LC_CTYPE: {
          // Need to change any of these for English as opposed to C?
          an: /^[A-Za-z\d]+$/g,
          al: /^[A-Za-z]+$/g,
          // biome-ignore lint/suspicious/noControlCharactersInRegex: intentional for LC_CTYPE control character class
          ct: /^[\u0000-\u001F\u007F]+$/g,
          dg: /^[\d]+$/g,
          gr: /^[\u0021-\u007E]+$/g,
          lw: /^[a-z]+$/g,
          pr: /^[\u0020-\u007E]+$/g,
          pu: /^[\u0021-\u002F\u003A-\u0040\u005B-\u0060\u007B-\u007E]+$/g,
          sp: /^[\f\n\r\t\v ]+$/g,
          up: /^[A-Z]+$/g,
          xd: /^[A-Fa-f\d]+$/g,
          CODESET: "UTF-8",
          // Used by sql_regcase
          lower: "abcdefghijklmnopqrstuvwxyz",
          upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        },
        LC_TIME: {
          // Comments include nl_langinfo() constant equivalents and any
          // changes from Blues' implementation
          a: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
          // ABDAY_
          A: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          // DAY_
          b: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
          // ABMON_
          B: [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December"
          ],
          // MON_
          c: "%a %d %b %Y %r %Z",
          // D_T_FMT // changed %T to %r per results
          p: ["AM", "PM"],
          // AM_STR/PM_STR
          P: ["am", "pm"],
          // Not available in nl_langinfo()
          r: "%I:%M:%S %p",
          // T_FMT_AMPM (Fixed for all locales)
          x: "%m/%d/%Y",
          // D_FMT // switched order of %m and %d; changed %y to %Y (C uses %y)
          X: "%r",
          // T_FMT // changed from %T to %r  (%T is default for C, not English US)
          // Following are from nl_langinfo() or https://www.cptec.inpe.br/sx4/sx4man2/g1ab02e/strftime.4.html
          alt_digits: "",
          // e.g., ordinal
          ERA: "",
          ERA_YEAR: "",
          ERA_D_T_FMT: "",
          ERA_D_FMT: "",
          ERA_T_FMT: ""
        },
        // Assuming distinction between numeric and monetary is thus:
        // See below for C locale
        LC_MONETARY: {
          // based on Windows "english" (English_United States.1252) locale
          int_curr_symbol: "USD",
          currency_symbol: "$",
          mon_decimal_point: ".",
          mon_thousands_sep: ",",
          mon_grouping: [3],
          // use mon_thousands_sep; "" for no grouping; additional array members
          // indicate successive group lengths after first group
          // (e.g., if to be 1,23,456, could be [3, 2])
          positive_sign: "",
          negative_sign: "-",
          int_frac_digits: 2,
          // Fractional digits only for money defaults?
          frac_digits: 2,
          p_cs_precedes: 1,
          // positive currency symbol follows value = 0; precedes value = 1
          p_sep_by_space: 0,
          // 0: no space between curr. symbol and value; 1: space sep. them unless symb.
          // and sign are adjacent then space sep. them from value; 2: space sep. sign
          // and value unless symb. and sign are adjacent then space separates
          n_cs_precedes: 1,
          // see p_cs_precedes
          n_sep_by_space: 0,
          // see p_sep_by_space
          p_sign_posn: 3,
          // 0: parentheses surround quantity and curr. symbol; 1: sign precedes them;
          // 2: sign follows them; 3: sign immed. precedes curr. symbol; 4: sign immed.
          // succeeds curr. symbol
          n_sign_posn: 0
          // see p_sign_posn
        },
        LC_NUMERIC: {
          // based on Windows "english" (English_United States.1252) locale
          decimal_point: ".",
          thousands_sep: ",",
          grouping: [3]
          // see mon_grouping, but for non-monetary values (use thousands_sep)
        },
        LC_MESSAGES: {
          YESEXPR: "^[yY].*",
          NOEXPR: "^[nN].*",
          YESSTR: "",
          NOSTR: ""
        },
        nplurals: _nplurals2a
      };
      locales.en_US = copyValue(locales.en);
      locales.en_US.LC_TIME.c = "%a %d %b %Y %r %Z";
      locales.en_US.LC_TIME.x = "%D";
      locales.en_US.LC_TIME.X = "%r";
      locales.en_US.LC_MONETARY.int_curr_symbol = "USD ";
      locales.en_US.LC_MONETARY.p_sign_posn = 1;
      locales.en_US.LC_MONETARY.n_sign_posn = 1;
      locales.en_US.LC_MONETARY.mon_grouping = [3, 3];
      locales.en_US.LC_NUMERIC.thousands_sep = "";
      locales.en_US.LC_NUMERIC.grouping = [];
      locales.en_GB = copyValue(locales.en);
      locales.en_GB.LC_TIME.r = "%l:%M:%S %P %Z";
      locales.en_AU = copyValue(locales.en_GB);
      locales.C = copyValue(locales.en);
      locales.C.LC_CTYPE.CODESET = "ANSI_X3.4-1968";
      locales.C.LC_MONETARY = {
        int_curr_symbol: "",
        currency_symbol: "",
        mon_decimal_point: "",
        mon_thousands_sep: "",
        mon_grouping: [],
        p_cs_precedes: 127,
        p_sep_by_space: 127,
        n_cs_precedes: 127,
        n_sep_by_space: 127,
        p_sign_posn: 127,
        n_sign_posn: 127,
        positive_sign: "",
        negative_sign: "",
        int_frac_digits: 127,
        frac_digits: 127
      };
      locales.C.LC_NUMERIC = {
        decimal_point: ".",
        thousands_sep: "",
        grouping: []
      };
      locales.C.LC_TIME.c = "%a %b %e %H:%M:%S %Y";
      locales.C.LC_TIME.x = "%m/%d/%y";
      locales.C.LC_TIME.X = "%H:%M:%S";
      locales.C.LC_MESSAGES.YESEXPR = "^[yY]";
      locales.C.LC_MESSAGES.NOEXPR = "^[nN]";
      locales.fr = copyValue(locales.en);
      locales.fr.nplurals = _nplurals2b;
      locales.fr.LC_TIME.a = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];
      locales.fr.LC_TIME.A = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
      locales.fr.LC_TIME.b = [
        "jan",
        "f\xE9v",
        "mar",
        "avr",
        "mai",
        "jun",
        "jui",
        "ao\xFB",
        "sep",
        "oct",
        "nov",
        "d\xE9c"
      ];
      locales.fr.LC_TIME.B = [
        "janvier",
        "f\xE9vrier",
        "mars",
        "avril",
        "mai",
        "juin",
        "juillet",
        "ao\xFBt",
        "septembre",
        "octobre",
        "novembre",
        "d\xE9cembre"
      ];
      locales.fr.LC_TIME.c = "%a %d %b %Y %T %Z";
      locales.fr.LC_TIME.p = ["", ""];
      locales.fr.LC_TIME.P = ["", ""];
      locales.fr.LC_TIME.x = "%d.%m.%Y";
      locales.fr.LC_TIME.X = "%T";
      locales.fr_CA = copyValue(locales.fr);
      locales.fr_CA.LC_TIME.x = "%Y-%m-%d";
    }
    let currentLocale = getPhpRuntimeString("locale", "");
    if (!currentLocale) {
      currentLocale = "en_US";
      if (typeof window !== "undefined" && window.document) {
        const d = window.document;
        const NS_XHTML = "https://www.w3.org/1999/xhtml";
        const NS_XML = "https://www.w3.org/XML/1998/namespace";
        const htmlNsElement = d.getElementsByTagNameNS ? d.getElementsByTagNameNS(NS_XHTML, "html")[0] : void 0;
        if (htmlNsElement) {
          const xmlLang = htmlNsElement.getAttributeNS(NS_XML, "lang");
          if (xmlLang) {
            currentLocale = xmlLang;
          } else {
            const htmlLang = htmlNsElement.getAttribute("lang");
            if (htmlLang) {
              currentLocale = htmlLang;
            }
          }
        } else {
          const htmlElement = d.getElementsByTagName("html")[0];
          const htmlLang = htmlElement == null ? void 0 : htmlElement.getAttribute("lang");
          if (htmlLang) {
            currentLocale = htmlLang;
          }
        }
      }
    }
    currentLocale = currentLocale.replace("-", "_");
    if (!(currentLocale in locales)) {
      const languageLocale = currentLocale.replace(/_[a-zA-Z]+$/, "");
      if (languageLocale in locales) {
        currentLocale = languageLocale;
      }
    }
    setPhpRuntimeEntry("locale", currentLocale);
    const localeCategoriesValue = getPhpRuntimeEntry("localeCategories");
    const localeCategories = isLocaleCategoryMap(localeCategoriesValue) ? localeCategoriesValue : {
      LC_COLLATE: currentLocale,
      // for string comparison, see strcoll()
      LC_CTYPE: currentLocale,
      // for character classification and conversion, for example strtoupper()
      LC_MONETARY: currentLocale,
      // for localeconv()
      LC_NUMERIC: currentLocale,
      // for decimal separator (See also localeconv())
      LC_TIME: currentLocale,
      // for date and time formatting with strftime()
      // for system responses (available if PHP was compiled with libintl):
      LC_MESSAGES: currentLocale
    };
    if (localeCategoriesValue !== localeCategories) {
      setPhpRuntimeEntry("localeCategories", localeCategories);
    }
    let requestedLocale = locale;
    if (requestedLocale === null || requestedLocale === "") {
      requestedLocale = getenv(category) || getenv("LANG");
    } else if (Array.isArray(requestedLocale)) {
      for (i = 0; i < requestedLocale.length; i++) {
        const candidate = requestedLocale[i];
        if (typeof candidate !== "string") {
          if (i === requestedLocale.length - 1) {
            return false;
          }
          continue;
        }
        if (!(candidate in locales)) {
          if (i === requestedLocale.length - 1) {
            return false;
          }
          continue;
        }
        requestedLocale = candidate;
        break;
      }
    }
    if (requestedLocale === "0" || requestedLocale === 0) {
      if (category === "LC_ALL") {
        for (const categ of Object.keys(localeCategories)) {
          cats.push(categ + "=" + localeCategories[categ]);
        }
        return cats.join(";");
      }
      return (_c = localeCategories[category]) != null ? _c : false;
    }
    if (typeof requestedLocale !== "string" || !(requestedLocale in locales)) {
      return false;
    }
    if (category === "LC_ALL") {
      for (const categ of Object.keys(localeCategories)) {
        localeCategories[categ] = requestedLocale;
      }
    } else {
      localeCategories[category] = requestedLocale;
    }
    return requestedLocale;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_alnum.js
  function ctype_alnum(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("an");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_alpha.js
  function ctype_alpha(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("al");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_cntrl.js
  function ctype_cntrl(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("ct");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_digit.js
  function ctype_digit(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("dg");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_graph.js
  function ctype_graph(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("gr");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_lower.js
  function ctype_lower(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("lw");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_print.js
  function ctype_print(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("pr");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_punct.js
  function ctype_punct(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("pu");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_space.js
  function ctype_space(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("sp");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_upper.js
  function ctype_upper(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("up");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/ctype/ctype_xdigit.js
  function ctype_xdigit(text) {
    if (typeof text !== "string") {
      return false;
    }
    setlocale("LC_ALL", 0);
    const pattern = getCtypePattern("xd");
    return pattern instanceof RegExp ? pattern.test(text) : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/checkdate.js
  function checkdate(m, d, y) {
    return m > 0 && m < 13 && y > 0 && y < 32768 && d > 0 && d <= new Date(y, m, 0).getDate();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/date.js
  function date(format, timestamp) {
    let jsdate = /* @__PURE__ */ new Date();
    let f;
    const txtWords = [
      "Sun",
      "Mon",
      "Tues",
      "Wednes",
      "Thurs",
      "Fri",
      "Satur",
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ];
    const formatChr = /\\?(.?)/gi;
    const hasFormatterToken = (token) => Object.hasOwn(f, token);
    const formatChrCb = function(t, s) {
      return hasFormatterToken(t) ? String(f[t]()) : s;
    };
    const _pad = function(n, c) {
      let str = String(n);
      while (str.length < c) {
        str = "0" + str;
      }
      return str;
    };
    f = {
      // Day
      d: function() {
        return _pad(f.j(), 2);
      },
      D: function() {
        return String(f.l()).slice(0, 3);
      },
      j: function() {
        return jsdate.getDate();
      },
      l: function() {
        var _a;
        return ((_a = txtWords[Number(f.w())]) != null ? _a : "") + "day";
      },
      N: function() {
        return Number(f.w()) || 7;
      },
      S: function() {
        const j = Number(f.j());
        let i = j % 10;
        if (i <= 3 && Number.parseInt(String(j % 100 / 10), 10) === 1) {
          i = 0;
        }
        return ["st", "nd", "rd"][i - 1] || "th";
      },
      w: function() {
        return jsdate.getDay();
      },
      z: function() {
        const a = new Date(Number(f.Y()), Number(f.n()) - 1, Number(f.j()));
        const b = new Date(Number(f.Y()), 0, 1);
        return Math.round((a.getTime() - b.getTime()) / 864e5);
      },
      // Week
      W: function() {
        const a = new Date(Number(f.Y()), Number(f.n()) - 1, Number(f.j()) - Number(f.N()) + 3);
        const b = new Date(a.getFullYear(), 0, 4);
        return _pad(1 + Math.round((a.getTime() - b.getTime()) / 864e5 / 7), 2);
      },
      // Month
      F: function() {
        var _a;
        return (_a = txtWords[6 + Number(f.n())]) != null ? _a : "";
      },
      m: function() {
        return _pad(f.n(), 2);
      },
      M: function() {
        return String(f.F()).slice(0, 3);
      },
      n: function() {
        return jsdate.getMonth() + 1;
      },
      t: function() {
        return new Date(Number(f.Y()), Number(f.n()), 0).getDate();
      },
      // Year
      L: function() {
        const j = Number(f.Y());
        return j % 4 === 0 && j % 100 !== 0 || j % 400 === 0 ? 1 : 0;
      },
      o: function() {
        const n = Number(f.n());
        const W = Number(f.W());
        const Y = Number(f.Y());
        return Y + (n === 12 && W < 9 ? 1 : n === 1 && W > 9 ? -1 : 0);
      },
      Y: function() {
        return jsdate.getFullYear();
      },
      y: function() {
        return String(f.Y()).slice(-2);
      },
      // Time
      a: function() {
        return jsdate.getHours() > 11 ? "pm" : "am";
      },
      A: function() {
        return String(f.a()).toUpperCase();
      },
      B: function() {
        const H = jsdate.getUTCHours() * 3600;
        const i = jsdate.getUTCMinutes() * 60;
        const s = jsdate.getUTCSeconds();
        return _pad(Math.floor((H + i + s + 3600) / 86.4) % 1e3, 3);
      },
      g: function() {
        return Number(f.G()) % 12 || 12;
      },
      G: function() {
        return jsdate.getHours();
      },
      h: function() {
        return _pad(f.g(), 2);
      },
      H: function() {
        return _pad(f.G(), 2);
      },
      i: function() {
        return _pad(jsdate.getMinutes(), 2);
      },
      s: function() {
        return _pad(jsdate.getSeconds(), 2);
      },
      u: function() {
        return _pad(jsdate.getMilliseconds() * 1e3, 6);
      },
      // Timezone
      e: function() {
        const msg = "Not supported (see source code of date() for timezone on how to add support)";
        throw new Error(msg);
      },
      I: function() {
        const a = new Date(Number(f.Y()), 0);
        const c = Date.UTC(Number(f.Y()), 0);
        const b = new Date(Number(f.Y()), 6);
        const d = Date.UTC(Number(f.Y()), 6);
        return a.getTime() - c !== b.getTime() - d ? 1 : 0;
      },
      O: function() {
        const tzo = jsdate.getTimezoneOffset();
        const a = Math.abs(tzo);
        return (tzo > 0 ? "-" : "+") + _pad(Math.floor(a / 60) * 100 + a % 60, 4);
      },
      P: function() {
        const O = String(f.O());
        return O.slice(0, 3) + ":" + O.slice(3, 5);
      },
      T: function() {
        return "UTC";
      },
      Z: function() {
        return -jsdate.getTimezoneOffset() * 60;
      },
      // Full Date/Time
      c: function() {
        return "Y-m-d\\TH:i:sP".replace(formatChr, formatChrCb);
      },
      r: function() {
        return "D, d M Y H:i:s O".replace(formatChr, formatChrCb);
      },
      U: function() {
        return jsdate.getTime() / 1e3 | 0;
      }
    };
    const _date = function(formatStr, timestampValue) {
      jsdate = timestampValue === void 0 ? /* @__PURE__ */ new Date() : timestampValue instanceof Date ? new Date(timestampValue) : new Date(Number(timestampValue) * 1e3);
      return formatStr.replace(formatChr, formatChrCb);
    };
    return _date(format, timestamp);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/strtotime.js
  var reSpace = "[ \\t]+";
  var reSpaceOpt = "[ \\t]*";
  var reMeridian = "(?:([ap])\\.?m\\.?([\\t ]|$))";
  var reHour24 = "(2[0-4]|[01]?[0-9])";
  var reHour24lz = "([01][0-9]|2[0-4])";
  var reHour12 = "(0?[1-9]|1[0-2])";
  var reMinute = "([0-5]?[0-9])";
  var reMinutelz = "([0-5][0-9])";
  var reSecond = "(60|[0-5]?[0-9])";
  var reSecondlz = "(60|[0-5][0-9])";
  var reFrac = "(?:\\.([0-9]+))";
  var reDayfull = "sunday|monday|tuesday|wednesday|thursday|friday|saturday";
  var reDayabbr = "sun|mon|tue|wed|thu|fri|sat";
  var reDaytext = reDayfull + "|" + reDayabbr + "|weekdays?";
  var reReltextnumber = "first|second|third|fourth|fifth|sixth|seventh|eighth?|ninth|tenth|eleventh|twelfth";
  var reReltexttext = "next|last|previous|this";
  var reReltextunit = "(?:second|sec|minute|min|hour|day|fortnight|forthnight|month|year)s?|weeks|" + reDaytext;
  var reYear = "([0-9]{1,4})";
  var reYear2 = "([0-9]{2})";
  var reYear4 = "([0-9]{4})";
  var reYear4withSign = "([+-]?[0-9]{4})";
  var reMonth = "(1[0-2]|0?[0-9])";
  var reMonthlz = "(0[0-9]|1[0-2])";
  var reDay = "(?:(3[01]|[0-2]?[0-9])(?:st|nd|rd|th)?)";
  var reDaylz = "(0[0-9]|[1-2][0-9]|3[01])";
  var reMonthFull = "january|february|march|april|may|june|july|august|september|october|november|december";
  var reMonthAbbr = "jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec";
  var reMonthroman = "i[vx]|vi{0,3}|xi{0,2}|i{1,3}";
  var reMonthText = "(" + reMonthFull + "|" + reMonthAbbr + "|" + reMonthroman + ")";
  var reTzCorrection = "((?:GMT)?([+-])" + reHour24 + ":?" + reMinute + "?)";
  var reTzAbbr = "\\(?([a-zA-Z]{1,6})\\)?";
  var reDayOfYear = "(00[1-9]|0[1-9][0-9]|[12][0-9][0-9]|3[0-5][0-9]|36[0-6])";
  var reWeekOfYear = "(0[1-9]|[1-4][0-9]|5[0-3])";
  var reDateNoYear = reMonthText + "[ .\\t-]*" + reDay + "[,.stndrh\\t ]*";
  function processMeridian(hour, meridian) {
    const normalizedMeridian = meridian == null ? void 0 : meridian.toLowerCase();
    switch (normalizedMeridian) {
      case "a":
        hour += hour === 12 ? -12 : 0;
        break;
      case "p":
        hour += hour !== 12 ? 12 : 0;
        break;
    }
    return hour;
  }
  function processYear(yearStr) {
    let year = +yearStr;
    if (yearStr.length < 4 && year < 100) {
      year += year < 70 ? 2e3 : 1900;
    }
    return year;
  }
  function lookupMonth(monthStr) {
    var _a;
    const monthLookup = {
      jan: 0,
      january: 0,
      i: 0,
      feb: 1,
      february: 1,
      ii: 1,
      mar: 2,
      march: 2,
      iii: 2,
      apr: 3,
      april: 3,
      iv: 3,
      may: 4,
      v: 4,
      jun: 5,
      june: 5,
      vi: 5,
      jul: 6,
      july: 6,
      vii: 6,
      aug: 7,
      august: 7,
      viii: 7,
      sep: 8,
      sept: 8,
      september: 8,
      ix: 8,
      oct: 9,
      october: 9,
      x: 9,
      nov: 10,
      november: 10,
      xi: 10,
      dec: 11,
      december: 11,
      xii: 11
    };
    return (_a = monthLookup[monthStr.toLowerCase()]) != null ? _a : Number.NaN;
  }
  function lookupWeekday(dayStr, desiredSundayNumber = 0) {
    const dayNumbers = {
      mon: 1,
      monday: 1,
      tue: 2,
      tuesday: 2,
      wed: 3,
      wednesday: 3,
      thu: 4,
      thursday: 4,
      fri: 5,
      friday: 5,
      sat: 6,
      saturday: 6,
      sun: 0,
      sunday: 0
    };
    return dayNumbers[dayStr.toLowerCase()] || desiredSundayNumber;
  }
  function lookupRelative(relText) {
    var _a;
    const relativeNumbers = {
      last: -1,
      previous: -1,
      this: 0,
      first: 1,
      next: 1,
      second: 2,
      third: 3,
      fourth: 4,
      fifth: 5,
      sixth: 6,
      seventh: 7,
      eight: 8,
      eighth: 8,
      ninth: 9,
      tenth: 10,
      eleventh: 11,
      twelfth: 12
    };
    const relativeBehavior = {
      this: 1
    };
    const relTextLower = relText.toLowerCase();
    return {
      amount: (_a = relativeNumbers[relTextLower]) != null ? _a : 0,
      behavior: relativeBehavior[relTextLower] || 0
    };
  }
  function processTzCorrection(tzOffset, oldValue = Number.NaN) {
    var _a, _b;
    const reTzCorrectionLoose = /(?:GMT)?([+-])(\d+)(:?)(\d{0,2})/i;
    const tzMatch = tzOffset == null ? void 0 : tzOffset.match(reTzCorrectionLoose);
    if (!tzMatch) {
      return oldValue;
    }
    const sign = tzMatch[1] === "-" ? -1 : 1;
    let hours = +((_a = tzMatch[2]) != null ? _a : 0);
    let minutes = +((_b = tzMatch[4]) != null ? _b : 0);
    if (!tzMatch[4] && !tzMatch[3]) {
      minutes = Math.floor(hours % 100);
      hours = Math.floor(hours / 100);
    }
    return sign * (hours * 60 + minutes) * 60;
  }
  var tzAbbrOffsets = {
    acdt: 37800,
    acst: 34200,
    addt: -7200,
    adt: -10800,
    aedt: 39600,
    aest: 36e3,
    ahdt: -32400,
    ahst: -36e3,
    akdt: -28800,
    akst: -32400,
    amt: -13840,
    apt: -10800,
    ast: -14400,
    awdt: 32400,
    awst: 28800,
    awt: -10800,
    bdst: 7200,
    bdt: -36e3,
    bmt: -14309,
    bst: 3600,
    cast: 34200,
    cat: 7200,
    cddt: -14400,
    cdt: -18e3,
    cemt: 10800,
    cest: 7200,
    cet: 3600,
    cmt: -15408,
    cpt: -18e3,
    cst: -21600,
    cwt: -18e3,
    chst: 36e3,
    dmt: -1521,
    eat: 10800,
    eddt: -10800,
    edt: -14400,
    eest: 10800,
    eet: 7200,
    emt: -26248,
    ept: -14400,
    est: -18e3,
    ewt: -14400,
    ffmt: -14660,
    fmt: -4056,
    gdt: 39600,
    gmt: 0,
    gst: 36e3,
    hdt: -34200,
    hkst: 32400,
    hkt: 28800,
    hmt: -19776,
    hpt: -34200,
    hst: -36e3,
    hwt: -34200,
    iddt: 14400,
    idt: 10800,
    imt: 25025,
    ist: 7200,
    jdt: 36e3,
    jmt: 8440,
    jst: 32400,
    kdt: 36e3,
    kmt: 5736,
    kst: 30600,
    lst: 9394,
    mddt: -18e3,
    mdst: 16279,
    mdt: -21600,
    mest: 7200,
    met: 3600,
    mmt: 9017,
    mpt: -21600,
    msd: 14400,
    msk: 10800,
    mst: -25200,
    mwt: -21600,
    nddt: -5400,
    ndt: -9052,
    npt: -9e3,
    nst: -12600,
    nwt: -9e3,
    nzdt: 46800,
    nzmt: 41400,
    nzst: 43200,
    pddt: -21600,
    pdt: -25200,
    pkst: 21600,
    pkt: 18e3,
    plmt: 25590,
    pmt: -13236,
    ppmt: -17340,
    ppt: -25200,
    pst: -28800,
    pwt: -25200,
    qmt: -18840,
    rmt: 5794,
    sast: 7200,
    sdmt: -16800,
    sjmt: -20173,
    smt: -13884,
    sst: -39600,
    tbmt: 10751,
    tmt: 12344,
    uct: 0,
    utc: 0,
    wast: 7200,
    wat: 3600,
    wemt: 7200,
    west: 3600,
    wet: 0,
    wib: 25200,
    wita: 28800,
    wit: 32400,
    wmt: 5040,
    yddt: -25200,
    ydt: -28800,
    ypt: -28800,
    yst: -32400,
    ywt: -28800,
    a: 3600,
    b: 7200,
    c: 10800,
    d: 14400,
    e: 18e3,
    f: 21600,
    g: 25200,
    h: 28800,
    i: 32400,
    k: 36e3,
    l: 39600,
    m: 43200,
    n: -3600,
    o: -7200,
    p: -10800,
    q: -14400,
    r: -18e3,
    s: -21600,
    t: -25200,
    u: -28800,
    v: -32400,
    w: -36e3,
    x: -39600,
    y: -43200,
    z: 0
  };
  var formats = {
    yesterday: {
      regex: /^yesterday/i,
      name: "yesterday",
      callback() {
        this.rd -= 1;
        return this.resetTime();
      }
    },
    now: {
      regex: /^now/i,
      name: "now"
      // do nothing
    },
    noon: {
      regex: /^noon/i,
      name: "noon",
      callback() {
        return this.resetTime() && this.time(12, 0, 0, 0);
      }
    },
    midnightOrToday: {
      regex: /^(midnight|today)/i,
      name: "midnight | today",
      callback() {
        return this.resetTime();
      }
    },
    tomorrow: {
      regex: /^tomorrow/i,
      name: "tomorrow",
      callback() {
        this.rd += 1;
        return this.resetTime();
      }
    },
    timestamp: {
      regex: /^@(-?\d+)/i,
      name: "timestamp",
      callback(match, timestamp) {
        this.rs += +timestamp;
        this.y = 1970;
        this.m = 0;
        this.d = 1;
        this.dates = 0;
        return this.resetTime() && this.zone(0);
      }
    },
    firstOrLastDay: {
      regex: /^(first|last) day of/i,
      name: "firstdayof | lastdayof",
      callback(match, day) {
        if (day.toLowerCase() === "first") {
          this.firstOrLastDayOfMonth = 1;
        } else {
          this.firstOrLastDayOfMonth = -1;
        }
      }
    },
    backOrFrontOf: {
      regex: new RegExp("^(back|front) of " + reHour24 + reSpaceOpt + reMeridian + "?", "i"),
      name: "backof | frontof",
      callback(match, side, hours, meridian) {
        const back = side.toLowerCase() === "back";
        let hour = +hours;
        let minute = 15;
        if (!back) {
          hour -= 1;
          minute = 45;
        }
        hour = processMeridian(hour, meridian);
        return this.resetTime() && this.time(hour, minute, 0, 0);
      }
    },
    weekdayOf: {
      regex: new RegExp("^(" + reReltextnumber + "|" + reReltexttext + ")" + reSpace + "(" + reDayfull + "|" + reDayabbr + ")" + reSpace + "of", "i"),
      name: "weekdayof"
      // todo
    },
    mssqltime: {
      regex: new RegExp("^" + reHour12 + ":" + reMinutelz + ":" + reSecondlz + "[:.]([0-9]+)" + reMeridian, "i"),
      name: "mssqltime",
      callback(match, hour, minute, second, frac, meridian) {
        return this.time(processMeridian(+hour, meridian), +minute, +second, +frac.substr(0, 3));
      }
    },
    oracledate: {
      regex: /^(\d{2})-([A-Z]{3})-(\d{2})$/i,
      name: "d-M-y",
      callback(match, day, monthText, year) {
        var _a;
        const monthByName = {
          JAN: 0,
          FEB: 1,
          MAR: 2,
          APR: 3,
          MAY: 4,
          JUN: 5,
          JUL: 6,
          AUG: 7,
          SEP: 8,
          OCT: 9,
          NOV: 10,
          DEC: 11
        };
        const month = (_a = monthByName[monthText.toUpperCase()]) != null ? _a : Number.NaN;
        return this.ymd(2e3 + parseInt(year, 10), month, parseInt(day, 10));
      }
    },
    timeLong12: {
      regex: new RegExp("^" + reHour12 + "[:.]" + reMinute + "[:.]" + reSecondlz + reSpaceOpt + reMeridian, "i"),
      name: "timelong12",
      callback(match, hour, minute, second, meridian) {
        return this.time(processMeridian(+hour, meridian), +minute, +second, 0);
      }
    },
    timeShort12: {
      regex: new RegExp("^" + reHour12 + "[:.]" + reMinutelz + reSpaceOpt + reMeridian, "i"),
      name: "timeshort12",
      callback(match, hour, minute, meridian) {
        return this.time(processMeridian(+hour, meridian), +minute, 0, 0);
      }
    },
    timeTiny12: {
      regex: new RegExp("^" + reHour12 + reSpaceOpt + reMeridian, "i"),
      name: "timetiny12",
      callback(match, hour, meridian) {
        return this.time(processMeridian(+hour, meridian), 0, 0, 0);
      }
    },
    soap: {
      regex: new RegExp("^" + reYear4 + "-" + reMonthlz + "-" + reDaylz + "T" + reHour24lz + ":" + reMinutelz + ":" + reSecondlz + reFrac + reTzCorrection + "?", "i"),
      name: "soap",
      callback(match, year, month, day, hour, minute, second, frac, tzCorrection) {
        return this.ymd(+year, +month - 1, +day) && this.time(+hour, +minute, +second, +frac.substr(0, 3)) && this.zone(processTzCorrection(tzCorrection));
      }
    },
    wddx: {
      regex: new RegExp("^" + reYear4 + "-" + reMonth + "-" + reDay + "T" + reHour24 + ":" + reMinute + ":" + reSecond),
      name: "wddx",
      callback(match, year, month, day, hour, minute, second) {
        return this.ymd(+year, +month - 1, +day) && this.time(+hour, +minute, +second, 0);
      }
    },
    exif: {
      regex: new RegExp("^" + reYear4 + ":" + reMonthlz + ":" + reDaylz + " " + reHour24lz + ":" + reMinutelz + ":" + reSecondlz, "i"),
      name: "exif",
      callback(match, year, month, day, hour, minute, second) {
        return this.ymd(+year, +month - 1, +day) && this.time(+hour, +minute, +second, 0);
      }
    },
    xmlRpc: {
      regex: new RegExp("^" + reYear4 + reMonthlz + reDaylz + "T" + reHour24 + ":" + reMinutelz + ":" + reSecondlz),
      name: "xmlrpc",
      callback(match, year, month, day, hour, minute, second) {
        return this.ymd(+year, +month - 1, +day) && this.time(+hour, +minute, +second, 0);
      }
    },
    xmlRpcNoColon: {
      regex: new RegExp("^" + reYear4 + reMonthlz + reDaylz + "[Tt]" + reHour24 + reMinutelz + reSecondlz),
      name: "xmlrpcnocolon",
      callback(match, year, month, day, hour, minute, second) {
        return this.ymd(+year, +month - 1, +day) && this.time(+hour, +minute, +second, 0);
      }
    },
    clf: {
      regex: new RegExp("^" + reDay + "/(" + reMonthAbbr + ")/" + reYear4 + ":" + reHour24lz + ":" + reMinutelz + ":" + reSecondlz + reSpace + reTzCorrection, "i"),
      name: "clf",
      callback(match, day, month, year, hour, minute, second, tzCorrection) {
        return this.ymd(+year, lookupMonth(month), +day) && this.time(+hour, +minute, +second, 0) && this.zone(processTzCorrection(tzCorrection));
      }
    },
    iso8601long: {
      regex: new RegExp("^t?" + reHour24 + "[:.]" + reMinute + "[:.]" + reSecond + reFrac, "i"),
      name: "iso8601long",
      callback(match, hour, minute, second, frac) {
        return this.time(+hour, +minute, +second, +frac.substr(0, 3));
      }
    },
    dateTextual: {
      regex: new RegExp("^" + reMonthText + "[ .\\t-]*" + reDay + "[,.stndrh\\t ]+" + reYear, "i"),
      name: "datetextual",
      callback(match, month, day, year) {
        return this.ymd(processYear(year), lookupMonth(month), +day);
      }
    },
    pointedDate4: {
      regex: new RegExp("^" + reDay + "[.\\t-]" + reMonth + "[.-]" + reYear4),
      name: "pointeddate4",
      callback(match, day, month, year) {
        return this.ymd(+year, +month - 1, +day);
      }
    },
    pointedDate2: {
      regex: new RegExp("^" + reDay + "[.\\t]" + reMonth + "\\." + reYear2),
      name: "pointeddate2",
      callback(match, day, month, year) {
        return this.ymd(processYear(year), +month - 1, +day);
      }
    },
    timeLong24: {
      regex: new RegExp("^t?" + reHour24 + "[:.]" + reMinute + "[:.]" + reSecond),
      name: "timelong24",
      callback(match, hour, minute, second) {
        return this.time(+hour, +minute, +second, 0);
      }
    },
    dateNoColon: {
      regex: new RegExp("^" + reYear4 + reMonthlz + reDaylz),
      name: "datenocolon",
      callback(match, year, month, day) {
        return this.ymd(+year, +month - 1, +day);
      }
    },
    pgydotd: {
      regex: new RegExp("^" + reYear4 + "\\.?" + reDayOfYear),
      name: "pgydotd",
      callback(match, year, day) {
        return this.ymd(+year, 0, +day);
      }
    },
    timeShort24: {
      regex: new RegExp("^t?" + reHour24 + "[:.]" + reMinute, "i"),
      name: "timeshort24",
      callback(match, hour, minute) {
        return this.time(+hour, +minute, 0, 0);
      }
    },
    iso8601noColon: {
      regex: new RegExp("^t?" + reHour24lz + reMinutelz + reSecondlz, "i"),
      name: "iso8601nocolon",
      callback(match, hour, minute, second) {
        return this.time(+hour, +minute, +second, 0);
      }
    },
    iso8601dateSlash: {
      // eventhough the trailing slash is optional in PHP
      // here it's mandatory and inputs without the slash
      // are handled by dateslash
      regex: new RegExp("^" + reYear4 + "/" + reMonthlz + "/" + reDaylz + "/"),
      name: "iso8601dateslash",
      callback(match, year, month, day) {
        return this.ymd(+year, +month - 1, +day);
      }
    },
    dateSlash: {
      regex: new RegExp("^" + reYear4 + "/" + reMonth + "/" + reDay),
      name: "dateslash",
      callback(match, year, month, day) {
        return this.ymd(+year, +month - 1, +day);
      }
    },
    american: {
      regex: new RegExp("^" + reMonth + "/" + reDay + "/" + reYear),
      name: "american",
      callback(match, month, day, year) {
        return this.ymd(processYear(year), +month - 1, +day);
      }
    },
    americanShort: {
      regex: new RegExp("^" + reMonth + "/" + reDay),
      name: "americanshort",
      callback(match, month, day) {
        return this.ymd(this.y, +month - 1, +day);
      }
    },
    gnuDateShortOrIso8601date2: {
      // iso8601date2 is complete subset of gnudateshort
      regex: new RegExp("^" + reYear + "-" + reMonth + "-" + reDay),
      name: "gnudateshort | iso8601date2",
      callback(match, year, month, day) {
        return this.ymd(processYear(year), +month - 1, +day);
      }
    },
    iso8601date4: {
      regex: new RegExp("^" + reYear4withSign + "-" + reMonthlz + "-" + reDaylz),
      name: "iso8601date4",
      callback(match, year, month, day) {
        return this.ymd(+year, +month - 1, +day);
      }
    },
    gnuNoColon: {
      regex: new RegExp("^t?" + reHour24lz + reMinutelz, "i"),
      name: "gnunocolon",
      callback(match, hour, minute) {
        switch (this.times) {
          case 0:
            return this.time(+hour, +minute, 0, this.f);
          case 1:
            this.y = +hour * 100 + +minute;
            this.times++;
            return true;
          default:
            return false;
        }
      }
    },
    gnuDateShorter: {
      regex: new RegExp("^" + reYear4 + "-" + reMonth),
      name: "gnudateshorter",
      callback(match, year, month) {
        return this.ymd(+year, +month - 1, 1);
      }
    },
    pgTextReverse: {
      //             note: allowed years are from 32-9999
      // years below 32 should be treated as days in datefull
      regex: new RegExp("^(\\d{3,4}|[4-9]\\d|3[2-9])-(" + reMonthAbbr + ")-" + reDaylz, "i"),
      name: "pgtextreverse",
      callback(match, year, month, day) {
        return this.ymd(processYear(year), lookupMonth(month), +day);
      }
    },
    dateFull: {
      regex: new RegExp("^" + reDay + "[ \\t.-]*" + reMonthText + "[ \\t.-]*" + reYear, "i"),
      name: "datefull",
      callback(match, day, month, year) {
        return this.ymd(processYear(year), lookupMonth(month), +day);
      }
    },
    dateNoDay: {
      regex: new RegExp("^" + reMonthText + "[ .\\t-]*" + reYear4, "i"),
      name: "datenoday",
      callback(match, month, year) {
        return this.ymd(+year, lookupMonth(month), 1);
      }
    },
    dateNoDayRev: {
      regex: new RegExp("^" + reYear4 + "[ .\\t-]*" + reMonthText, "i"),
      name: "datenodayrev",
      callback(match, year, month) {
        return this.ymd(+year, lookupMonth(month), 1);
      }
    },
    pgTextShort: {
      regex: new RegExp("^(" + reMonthAbbr + ")-" + reDaylz + "-" + reYear, "i"),
      name: "pgtextshort",
      callback(match, month, day, year) {
        return this.ymd(processYear(year), lookupMonth(month), +day);
      }
    },
    dateNoYear: {
      regex: new RegExp("^" + reDateNoYear, "i"),
      name: "datenoyear",
      callback(match, month, day) {
        return this.ymd(this.y, lookupMonth(month), +day);
      }
    },
    dateNoYearRev: {
      regex: new RegExp("^" + reDay + "[ .\\t-]*" + reMonthText, "i"),
      name: "datenoyearrev",
      callback(match, day, month) {
        return this.ymd(this.y, lookupMonth(month), +day);
      }
    },
    isoWeekDay: {
      regex: new RegExp("^" + reYear4 + "-?W" + reWeekOfYear + "(?:-?([0-7]))?"),
      name: "isoweekday | isoweek",
      callback(match, year, week, day) {
        const dayOfWeek = day ? +day : 1;
        if (!this.ymd(+year, 0, 1)) {
          return false;
        }
        let jan1DayOfWeek = new Date(this.y, this.m, this.d).getDay();
        jan1DayOfWeek = 0 - (jan1DayOfWeek > 4 ? jan1DayOfWeek - 7 : jan1DayOfWeek);
        this.rd += jan1DayOfWeek + (+week - 1) * 7 + dayOfWeek;
        return true;
      }
    },
    relativeText: {
      regex: new RegExp("^(" + reReltextnumber + "|" + reReltexttext + ")" + reSpace + "(" + reReltextunit + ")", "i"),
      name: "relativetext",
      callback(match, relValue, relUnit) {
        const { amount, behavior } = lookupRelative(relValue);
        switch (relUnit.toLowerCase()) {
          case "sec":
          case "secs":
          case "second":
          case "seconds":
            this.rs += amount;
            break;
          case "min":
          case "mins":
          case "minute":
          case "minutes":
            this.ri += amount;
            break;
          case "hour":
          case "hours":
            this.rh += amount;
            break;
          case "day":
          case "days":
            this.rd += amount;
            break;
          case "fortnight":
          case "fortnights":
          case "forthnight":
          case "forthnights":
            this.rd += amount * 14;
            break;
          case "week":
          case "weeks":
            this.rd += amount * 7;
            break;
          case "month":
          case "months":
            this.rm += amount;
            break;
          case "year":
          case "years":
            this.ry += amount;
            break;
          case "mon":
          case "monday":
          case "tue":
          case "tuesday":
          case "wed":
          case "wednesday":
          case "thu":
          case "thursday":
          case "fri":
          case "friday":
          case "sat":
          case "saturday":
          case "sun":
          case "sunday":
            this.resetTime();
            this.weekday = lookupWeekday(relUnit, 7);
            this.weekdayBehavior = 1;
            this.rd += (amount > 0 ? amount - 1 : amount) * 7;
            break;
          case "weekday":
          case "weekdays":
            break;
        }
      }
    },
    relative: {
      regex: new RegExp("^([+-]*)[ \\t]*(\\d+)" + reSpaceOpt + "(" + reReltextunit + "|week)", "i"),
      name: "relative",
      callback(match, signs, relValue, relUnit) {
        const minuses = signs.replace(/[^-]/g, "").length;
        const amount = +relValue * Math.pow(-1, minuses);
        switch (relUnit.toLowerCase()) {
          case "sec":
          case "secs":
          case "second":
          case "seconds":
            this.rs += amount;
            break;
          case "min":
          case "mins":
          case "minute":
          case "minutes":
            this.ri += amount;
            break;
          case "hour":
          case "hours":
            this.rh += amount;
            break;
          case "day":
          case "days":
            this.rd += amount;
            break;
          case "fortnight":
          case "fortnights":
          case "forthnight":
          case "forthnights":
            this.rd += amount * 14;
            break;
          case "week":
          case "weeks":
            this.rd += amount * 7;
            break;
          case "month":
          case "months":
            this.rm += amount;
            break;
          case "year":
          case "years":
            this.ry += amount;
            break;
          case "mon":
          case "monday":
          case "tue":
          case "tuesday":
          case "wed":
          case "wednesday":
          case "thu":
          case "thursday":
          case "fri":
          case "friday":
          case "sat":
          case "saturday":
          case "sun":
          case "sunday":
            this.resetTime();
            this.weekday = lookupWeekday(relUnit, 7);
            this.weekdayBehavior = 1;
            this.rd += (amount > 0 ? amount - 1 : amount) * 7;
            break;
          case "weekday":
          case "weekdays":
            break;
        }
      }
    },
    dayText: {
      regex: new RegExp("^(" + reDaytext + ")", "i"),
      name: "daytext",
      callback(match, dayText) {
        this.resetTime();
        this.weekday = lookupWeekday(dayText, 0);
        if (this.weekdayBehavior !== 2) {
          this.weekdayBehavior = 1;
        }
      }
    },
    relativeTextWeek: {
      regex: new RegExp("^(" + reReltexttext + ")" + reSpace + "week", "i"),
      name: "relativetextweek",
      callback(match, relText) {
        this.weekdayBehavior = 2;
        switch (relText.toLowerCase()) {
          case "this":
            this.rd += 0;
            break;
          case "next":
            this.rd += 7;
            break;
          case "last":
          case "previous":
            this.rd -= 7;
            break;
        }
        if (isNaN(this.weekday)) {
          this.weekday = 1;
        }
      }
    },
    monthFullOrMonthAbbr: {
      regex: new RegExp("^(" + reMonthFull + "|" + reMonthAbbr + ")", "i"),
      name: "monthfull | monthabbr",
      callback(match, month) {
        return this.ymd(this.y, lookupMonth(month), this.d);
      }
    },
    tzCorrection: {
      regex: new RegExp("^" + reTzCorrection, "i"),
      name: "tzcorrection",
      callback(tzCorrection) {
        return this.zone(processTzCorrection(tzCorrection));
      }
    },
    tzAbbr: {
      regex: new RegExp("^" + reTzAbbr),
      name: "tzabbr",
      callback(match, abbr) {
        const offset = tzAbbrOffsets[abbr.toLowerCase()];
        if (offset == null || Number.isNaN(offset)) {
          return false;
        }
        return this.zone(offset);
      }
    },
    ago: {
      regex: /^ago/i,
      name: "ago",
      callback() {
        this.ry = -this.ry;
        this.rm = -this.rm;
        this.rd = -this.rd;
        this.rh = -this.rh;
        this.ri = -this.ri;
        this.rs = -this.rs;
        this.rf = -this.rf;
      }
    },
    year4: {
      regex: new RegExp("^" + reYear4),
      name: "year4",
      callback(match, year) {
        this.y = +year;
        return true;
      }
    },
    whitespace: {
      regex: /^[ .,\t]+/,
      name: "whitespace"
      // do nothing
    },
    dateShortWithTimeLong: {
      regex: new RegExp("^" + reDateNoYear + "t?" + reHour24 + "[:.]" + reMinute + "[:.]" + reSecond, "i"),
      name: "dateshortwithtimelong",
      callback(match, month, day, hour, minute, second) {
        return this.ymd(this.y, lookupMonth(month), +day) && this.time(+hour, +minute, +second, 0);
      }
    },
    dateShortWithTimeLong12: {
      regex: new RegExp("^" + reDateNoYear + reHour12 + "[:.]" + reMinute + "[:.]" + reSecondlz + reSpaceOpt + reMeridian, "i"),
      name: "dateshortwithtimelong12",
      callback(match, month, day, hour, minute, second, meridian) {
        return this.ymd(this.y, lookupMonth(month), +day) && this.time(processMeridian(+hour, meridian), +minute, +second, 0);
      }
    },
    dateShortWithTimeShort: {
      regex: new RegExp("^" + reDateNoYear + "t?" + reHour24 + "[:.]" + reMinute, "i"),
      name: "dateshortwithtimeshort",
      callback(match, month, day, hour, minute) {
        return this.ymd(this.y, lookupMonth(month), +day) && this.time(+hour, +minute, 0, 0);
      }
    },
    dateShortWithTimeShort12: {
      regex: new RegExp("^" + reDateNoYear + reHour12 + "[:.]" + reMinutelz + reSpaceOpt + reMeridian, "i"),
      name: "dateshortwithtimeshort12",
      callback(match, month, day, hour, minute, meridian) {
        return this.ymd(this.y, lookupMonth(month), +day) && this.time(processMeridian(+hour, meridian), +minute, 0, 0);
      }
    }
  };
  var resultProto = {
    // date
    y: NaN,
    m: NaN,
    d: NaN,
    // time
    h: NaN,
    i: NaN,
    s: NaN,
    f: NaN,
    // relative shifts
    ry: 0,
    rm: 0,
    rd: 0,
    rh: 0,
    ri: 0,
    rs: 0,
    rf: 0,
    // weekday related shifts
    weekday: NaN,
    weekdayBehavior: 0,
    // first or last day of month
    // 0 none, 1 first, -1 last
    firstOrLastDayOfMonth: 0,
    // timezone correction in minutes
    z: NaN,
    // counters
    dates: 0,
    times: 0,
    zones: 0,
    // helper functions
    ymd(y, m, d) {
      if (this.dates > 0) {
        return false;
      }
      this.dates++;
      this.y = y;
      this.m = m;
      this.d = d;
      return true;
    },
    time(h, i, s, f) {
      if (this.times > 0) {
        return false;
      }
      this.times++;
      this.h = h;
      this.i = i;
      this.s = s;
      this.f = f;
      return true;
    },
    resetTime() {
      this.h = 0;
      this.i = 0;
      this.s = 0;
      this.f = 0;
      this.times = 0;
      return true;
    },
    zone(minutes) {
      if (this.zones <= 1) {
        this.zones++;
        this.z = minutes;
        return true;
      }
      return false;
    },
    toDate(relativeTo) {
      if (this.dates && !this.times) {
        this.h = this.i = this.s = this.f = 0;
      }
      if (isNaN(this.y)) {
        this.y = relativeTo.getFullYear();
      }
      if (isNaN(this.m)) {
        this.m = relativeTo.getMonth();
      }
      if (isNaN(this.d)) {
        this.d = relativeTo.getDate();
      }
      if (isNaN(this.h)) {
        this.h = relativeTo.getHours();
      }
      if (isNaN(this.i)) {
        this.i = relativeTo.getMinutes();
      }
      if (isNaN(this.s)) {
        this.s = relativeTo.getSeconds();
      }
      if (isNaN(this.f)) {
        this.f = relativeTo.getMilliseconds();
      }
      switch (this.firstOrLastDayOfMonth) {
        case 1:
          this.d = 1;
          break;
        case -1:
          this.d = 0;
          this.m += 1;
          break;
      }
      if (!isNaN(this.weekday)) {
        const date2 = new Date(relativeTo.getTime());
        date2.setFullYear(this.y, this.m, this.d);
        date2.setHours(this.h, this.i, this.s, this.f);
        const dow = date2.getDay();
        if (this.weekdayBehavior === 2) {
          if (dow === 0 && this.weekday !== 0) {
            this.weekday = -6;
          }
          if (this.weekday === 0 && dow !== 0) {
            this.weekday = 7;
          }
          this.d -= dow;
          this.d += this.weekday;
        } else {
          let diff = this.weekday - dow;
          if (this.rd < 0 && diff < 0 || this.rd >= 0 && diff <= -this.weekdayBehavior) {
            diff += 7;
          }
          if (this.weekday >= 0) {
            this.d += diff;
          } else {
            this.d -= 7 - (Math.abs(this.weekday) - dow);
          }
          this.weekday = NaN;
        }
      }
      this.y += this.ry;
      this.m += this.rm;
      this.d += this.rd;
      this.h += this.rh;
      this.i += this.ri;
      this.s += this.rs;
      this.f += this.rf;
      this.ry = this.rm = this.rd = 0;
      this.rh = this.ri = this.rs = this.rf = 0;
      const result = new Date(relativeTo.getTime());
      result.setFullYear(this.y, this.m, this.d);
      result.setHours(this.h, this.i, this.s, this.f);
      switch (this.firstOrLastDayOfMonth) {
        case 1:
          result.setDate(1);
          break;
        case -1:
          result.setMonth(result.getMonth() + 1, 0);
          break;
      }
      if (!isNaN(this.z) && result.getTimezoneOffset() !== this.z) {
        result.setUTCFullYear(result.getFullYear(), result.getMonth(), result.getDate());
        result.setUTCHours(result.getHours(), result.getMinutes(), result.getSeconds() - this.z, result.getMilliseconds());
      }
      return result;
    }
  };
  function strtotime(str, now) {
    const nowSeconds = now == null ? Math.floor(Date.now() / 1e3) : now;
    str = String(str);
    const rules = [
      formats.yesterday,
      formats.now,
      formats.noon,
      formats.midnightOrToday,
      formats.tomorrow,
      formats.timestamp,
      formats.firstOrLastDay,
      formats.backOrFrontOf,
      // formats.weekdayOf, // not yet implemented
      formats.timeTiny12,
      formats.timeShort12,
      formats.timeLong12,
      formats.mssqltime,
      formats.oracledate,
      formats.timeShort24,
      formats.timeLong24,
      formats.iso8601long,
      formats.gnuNoColon,
      formats.iso8601noColon,
      formats.americanShort,
      formats.american,
      formats.iso8601date4,
      formats.iso8601dateSlash,
      formats.dateSlash,
      formats.gnuDateShortOrIso8601date2,
      formats.gnuDateShorter,
      formats.dateFull,
      formats.pointedDate4,
      formats.pointedDate2,
      formats.dateNoDay,
      formats.dateNoDayRev,
      formats.dateTextual,
      formats.dateNoYear,
      formats.dateNoYearRev,
      formats.dateNoColon,
      formats.xmlRpc,
      formats.xmlRpcNoColon,
      formats.soap,
      formats.wddx,
      formats.exif,
      formats.pgydotd,
      formats.isoWeekDay,
      formats.pgTextShort,
      formats.pgTextReverse,
      formats.clf,
      formats.year4,
      formats.ago,
      formats.dayText,
      formats.relativeTextWeek,
      formats.relativeText,
      formats.monthFullOrMonthAbbr,
      formats.tzCorrection,
      formats.tzAbbr,
      formats.dateShortWithTimeShort12,
      formats.dateShortWithTimeLong12,
      formats.dateShortWithTimeShort,
      formats.dateShortWithTimeLong,
      formats.relative,
      formats.whitespace
    ];
    const result = { ...resultProto };
    while (str.length) {
      let longestMatch = null;
      let finalRule = null;
      for (const format of rules) {
        const match = str.match(format.regex);
        if (match) {
          if (!longestMatch || match[0].length > longestMatch[0].length) {
            longestMatch = match;
            finalRule = format;
          }
        }
      }
      if (!finalRule || !longestMatch) {
        return false;
      }
      if (finalRule.callback && finalRule.callback.apply(result, longestMatch) === false) {
        return false;
      }
      str = str.substr(longestMatch[0].length);
      finalRule = null;
      longestMatch = null;
    }
    return Math.floor(result.toDate(new Date(nowSeconds * 1e3)).getTime() / 1e3);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/date_parse.js
  function date_parse(date2) {
    let ts;
    try {
      ts = strtotime(date2, void 0);
    } catch (_e) {
      ts = false;
    }
    if (!ts) {
      return false;
    }
    const dt = new Date(ts * 1e3);
    const retObj = {
      year: dt.getFullYear(),
      month: dt.getMonth() + 1,
      day: dt.getDate(),
      hour: dt.getHours(),
      minute: dt.getMinutes(),
      second: dt.getSeconds(),
      fraction: Number.parseFloat(`0.${dt.getMilliseconds()}`),
      is_localtime: dt.getTimezoneOffset() !== 0
    };
    return retObj;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/getdate.js
  function getdate(timestamp) {
    var _a, _b;
    const _w = ["Sun", "Mon", "Tues", "Wednes", "Thurs", "Fri", "Satur"];
    const _m = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ];
    const d = typeof timestamp === "undefined" ? /* @__PURE__ */ new Date() : timestamp instanceof Date ? new Date(timestamp) : new Date(Number(timestamp) * 1e3);
    const w = d.getDay();
    const m = d.getMonth();
    const y = d.getFullYear();
    const r = {
      seconds: d.getSeconds(),
      minutes: d.getMinutes(),
      hours: d.getHours(),
      mday: d.getDate(),
      wday: w,
      mon: m + 1,
      year: y,
      yday: Math.floor((d.getTime() - new Date(y, 0, 1).getTime()) / 864e5),
      weekday: ((_a = _w[w]) != null ? _a : "") + "day",
      month: (_b = _m[m]) != null ? _b : "",
      "0": Number.parseInt(String(d.getTime() / 1e3), 10)
    };
    return r;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/gettimeofday.js
  function gettimeofday(returnFloat) {
    const t = /* @__PURE__ */ new Date();
    if (returnFloat) {
      return t.getTime() / 1e3;
    }
    const y = t.getFullYear();
    return {
      sec: t.getUTCSeconds(),
      usec: t.getUTCMilliseconds() * 1e3,
      minuteswest: t.getTimezoneOffset(),
      // Compare Jan 1 minus Jan 1 UTC to Jul 1 minus Jul 1 UTC to see if DST is observed.
      dsttime: Number(new Date(y, 0).getTime() - Date.UTC(y, 0) !== new Date(y, 6).getTime() - Date.UTC(y, 6))
    };
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/gmdate.js
  function gmdate(format, timestamp) {
    const dt = typeof timestamp === "undefined" ? /* @__PURE__ */ new Date() : timestamp instanceof Date ? new Date(timestamp) : new Date(Number(timestamp) * 1e3);
    const ts = Date.parse(dt.toUTCString().slice(0, -4)) / 1e3;
    return date(format, ts);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/gmmktime.js
  function gmmktime(hour, minute, second, month, day, year) {
    const d = /* @__PURE__ */ new Date();
    const resolved = [
      d.getUTCHours(),
      d.getUTCMinutes(),
      d.getUTCSeconds(),
      d.getUTCMonth() + 1,
      // +1 to fix JS months.
      d.getUTCDate(),
      d.getUTCFullYear()
    ];
    const input = [hour, minute, second, month, day, year];
    for (let i = 0; i < input.length; i++) {
      const value = input[i];
      if (typeof value !== "undefined") {
        const parsed = Number.parseInt(String(value), 10);
        if (Number.isNaN(parsed)) {
          return false;
        }
        resolved[i] = parsed;
      }
    }
    const normalizedYear = resolved[5] + (resolved[5] >= 0 ? resolved[5] <= 69 ? 2e3 : resolved[5] <= 100 ? 1900 : 0 : 0);
    d.setUTCFullYear(normalizedYear, resolved[3] - 1, resolved[4]);
    d.setUTCHours(resolved[0], resolved[1], resolved[2]);
    const time2 = d.getTime();
    return (time2 / 1e3 >> 0) - Number(time2 < 0);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/strftime.js
  var isStringArray = (value, key2) => {
    const candidate = value[key2];
    return Array.isArray(candidate) && candidate.every((item) => typeof item === "string");
  };
  var isLcTime = (value) => isStringArray(value, "a") && isStringArray(value, "A") && isStringArray(value, "b") && isStringArray(value, "B") && isStringArray(value, "p") && isStringArray(value, "P") && typeof value.c === "string" && typeof value.r === "string" && typeof value.x === "string" && typeof value.X === "string";
  function strftime(fmt, timestamp) {
    setlocale("LC_ALL", 0);
    const lcTimeBag = getPhpLocaleGroup("LC_TIME", "LC_TIME");
    if (!lcTimeBag || !isLcTime(lcTimeBag)) {
      return "";
    }
    const _xPad = function(x, pad, r = 10) {
      for (; Number.parseInt(String(x), 10) < r && r > 1; r /= 10) {
        x = String(pad) + x;
      }
      return String(x);
    };
    const lcTime = lcTimeBag;
    const formats2 = {
      a: function(d) {
        var _a;
        return (_a = lcTime.a[d.getDay()]) != null ? _a : "";
      },
      A: function(d) {
        var _a;
        return (_a = lcTime.A[d.getDay()]) != null ? _a : "";
      },
      b: function(d) {
        var _a;
        return (_a = lcTime.b[d.getMonth()]) != null ? _a : "";
      },
      B: function(d) {
        var _a;
        return (_a = lcTime.B[d.getMonth()]) != null ? _a : "";
      },
      C: function(d) {
        return _xPad(Number.parseInt(String(d.getFullYear() / 100), 10), 0);
      },
      d: ["getDate", "0"],
      e: ["getDate", " "],
      g: function(d) {
        const formatG = formats2.G;
        const isoYear = typeof formatG === "function" ? Number(formatG(d)) : d.getFullYear();
        return _xPad(Number.parseInt(String(isoYear / 100), 10), 0);
      },
      G: function(d) {
        let y = d.getFullYear();
        const formatV = formats2.V;
        const formatW = formats2.W;
        const V = typeof formatV === "function" ? Number.parseInt(String(formatV(d)), 10) : 0;
        const W = typeof formatW === "function" ? Number.parseInt(String(formatW(d)), 10) : 0;
        if (W > V) {
          y++;
        } else if (W === 0 && V >= 52) {
          y--;
        }
        return y;
      },
      H: ["getHours", "0"],
      I: function(d) {
        const I = d.getHours() % 12;
        return _xPad(I === 0 ? 12 : I, 0);
      },
      j: function(d) {
        const b = new Date(d.getFullYear(), 0);
        const ms = d.getTime() - b.getTime() - (d.getTimezoneOffset() - b.getTimezoneOffset()) * 6e4;
        const doy = Number.parseInt(String(ms / 6e4 / 60 / 24), 10) + 1;
        return _xPad(doy, 0, 100);
      },
      k: ["getHours", "0"],
      // not in PHP, but implemented here (as in Yahoo)
      l: function(d) {
        const l = d.getHours() % 12;
        return _xPad(l === 0 ? 12 : l, " ");
      },
      m: function(d) {
        return _xPad(d.getMonth() + 1, 0);
      },
      M: ["getMinutes", "0"],
      p: function(d) {
        var _a;
        return (_a = lcTime.p[d.getHours() >= 12 ? 1 : 0]) != null ? _a : "";
      },
      P: function(d) {
        var _a;
        return (_a = lcTime.P[d.getHours() >= 12 ? 1 : 0]) != null ? _a : "";
      },
      s: function(d) {
        return d.getTime() / 1e3;
      },
      S: ["getSeconds", "0"],
      u: function(d) {
        const dow = d.getDay();
        return dow === 0 ? 7 : dow;
      },
      U: function(d) {
        const formatJ = formats2.j;
        const doy = typeof formatJ === "function" ? Number.parseInt(String(formatJ(d)), 10) : 0;
        const rdow = 6 - d.getDay();
        const woy = Number.parseInt(String((doy + rdow) / 7), 10);
        return _xPad(woy, 0);
      },
      V: function(d) {
        const formatW = formats2.W;
        const formatV = formats2.V;
        const woy = typeof formatW === "function" ? Number.parseInt(String(formatW(d)), 10) : 0;
        const dow11 = (/* @__PURE__ */ new Date("" + d.getFullYear() + "/1/1")).getDay();
        let idow = woy + (dow11 > 4 || dow11 <= 1 ? 0 : 1);
        if (idow === 53 && (/* @__PURE__ */ new Date("" + d.getFullYear() + "/12/31")).getDay() < 4) {
          idow = 1;
        } else if (idow === 0) {
          idow = typeof formatV === "function" ? Number(formatV(/* @__PURE__ */ new Date("" + (d.getFullYear() - 1) + "/12/31"))) : 0;
        }
        return _xPad(idow, 0);
      },
      w: "getDay",
      W: function(d) {
        const formatJ = formats2.j;
        const formatU = formats2.u;
        const doy = typeof formatJ === "function" ? Number.parseInt(String(formatJ(d)), 10) : 0;
        const rdow = 7 - (typeof formatU === "function" ? Number(formatU(d)) : 0);
        const woy = Number.parseInt(String((doy + rdow) / 7), 10);
        return _xPad(woy, 0, 10);
      },
      y: function(d) {
        return _xPad(d.getFullYear() % 100, 0);
      },
      Y: "getFullYear",
      z: function(d) {
        const o = d.getTimezoneOffset();
        const H = _xPad(Number.parseInt(String(Math.abs(o / 60)), 10), 0);
        const M = _xPad(o % 60, 0);
        return (o > 0 ? "-" : "+") + H + M;
      },
      Z: function(d) {
        return d.toString().replace(/^.*\(([^)]+)\)$/, "$1");
      },
      "%": function() {
        return "%";
      }
    };
    const _date = typeof timestamp === "undefined" ? /* @__PURE__ */ new Date() : timestamp instanceof Date ? new Date(timestamp) : new Date(Number(timestamp) * 1e3);
    const aggregates = {
      c: "locale",
      D: "%m/%d/%y",
      F: "%Y-%m-%d",
      h: "%b",
      n: "\n",
      r: "locale",
      R: "%H:%M",
      t: "	",
      T: "%H:%M:%S",
      x: "locale",
      X: "locale"
    };
    while (fmt.match(/%[cDFhnrRtTxX]/)) {
      fmt = fmt.replace(/%([cDFhnrRtTxX])/g, function(_m0, m1) {
        var _a;
        const f = aggregates[m1];
        if (f === void 0) {
          return m1;
        }
        return f === "locale" ? String((_a = lcTime[m1]) != null ? _a : "") : f;
      });
    }
    const str = fmt.replace(/%([aAbBCdegGHIjklmMpPsSuUVwWyYzZ%])/g, function(_m0, m1) {
      const f = formats2[m1];
      if (typeof f === "string") {
        return String(_date[f]());
      } else if (typeof f === "function") {
        return String(f(_date));
      } else if (Array.isArray(f) && typeof f[0] === "string") {
        return _xPad(_date[f[0]](), f[1]);
      } else {
        return m1;
      }
    });
    return str;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/gmstrftime.js
  function gmstrftime(format, timestamp) {
    const date2 = typeof timestamp === "undefined" ? /* @__PURE__ */ new Date() : timestamp instanceof Date ? new Date(timestamp) : new Date(timestamp * 1e3);
    const utcTimestamp = Date.parse(date2.toUTCString().slice(0, -4)) / 1e3;
    return strftime(format, utcTimestamp);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/idate.js
  function idate(format, timestamp) {
    if (format === void 0) {
      throw new Error("idate() expects at least 1 parameter, 0 given");
    }
    if (!format.length || format.length > 1) {
      throw new Error("idate format is one char");
    }
    const _date = typeof timestamp === "undefined" ? /* @__PURE__ */ new Date() : timestamp instanceof Date ? new Date(timestamp.getTime()) : new Date(Number(timestamp) * 1e3);
    let a;
    switch (format) {
      case "B":
        return Math.floor((_date.getUTCHours() * 3600 + _date.getUTCMinutes() * 60 + _date.getUTCSeconds() + 3600) / 86.4) % 1e3;
      case "d":
        return _date.getDate();
      case "h":
        return _date.getHours() % 12 || 12;
      case "H":
        return _date.getHours();
      case "i":
        return _date.getMinutes();
      case "I":
        a = _date.getFullYear();
        return Number(new Date(a, 0).getTime() - Date.UTC(a, 0) !== new Date(a, 6).getTime() - Date.UTC(a, 6));
      case "L":
        a = _date.getFullYear();
        return !(a & 3) && (a % 100 || !(a % 400)) ? 1 : 0;
      case "m":
        return _date.getMonth() + 1;
      case "s":
        return _date.getSeconds();
      case "t":
        return new Date(_date.getFullYear(), _date.getMonth() + 1, 0).getDate();
      case "U":
        return Math.round(_date.getTime() / 1e3);
      case "w":
        return _date.getDay();
      case "W": {
        const weekDate = new Date(_date.getFullYear(), _date.getMonth(), _date.getDate() - (_date.getDay() || 7) + 3);
        return 1 + Math.round((weekDate.getTime() - new Date(weekDate.getFullYear(), 0, 4).getTime()) / 864e5 / 7);
      }
      case "y":
        return parseInt((_date.getFullYear() + "").slice(2), 10);
      // This function returns an integer, unlike _date()
      case "Y":
        return _date.getFullYear();
      case "z":
        return Math.floor((_date.getTime() - new Date(_date.getFullYear(), 0, 1).getTime()) / 864e5);
      case "Z":
        return -_date.getTimezoneOffset() * 60;
      default:
        throw new Error("Unrecognized _date format token");
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/microtime.js
  function microtime(getAsFloat) {
    let s = 0;
    let now = 0;
    if (typeof performance !== "undefined" && performance.now && performance.timing) {
      now = (performance.now() + performance.timing.navigationStart) / 1e3;
      if (getAsFloat) {
        return now;
      }
      s = now | 0;
      return Math.round((now - s) * 1e6) / 1e6 + " " + s;
    } else {
      now = (Date.now ? Date.now() : (/* @__PURE__ */ new Date()).getTime()) / 1e3;
      if (getAsFloat) {
        return now;
      }
      s = now | 0;
      return Math.round((now - s) * 1e3) / 1e3 + " " + s;
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/mktime.js
  function mktime(hour, minute, second, month, day, year) {
    const d = /* @__PURE__ */ new Date();
    const resolved = [
      d.getHours(),
      d.getMinutes(),
      d.getSeconds(),
      d.getMonth() + 1,
      // +1 to fix JS months.
      d.getDate(),
      d.getFullYear()
    ];
    const input = [hour, minute, second, month, day, year];
    for (let i = 0; i < input.length; i++) {
      const value = input[i];
      if (typeof value !== "undefined") {
        const parsed = Number.parseInt(String(value), 10);
        if (Number.isNaN(parsed)) {
          return false;
        }
        resolved[i] = parsed;
      }
    }
    const normalizedYear = resolved[5] + (resolved[5] >= 0 ? resolved[5] <= 69 ? 2e3 : resolved[5] <= 100 ? 1900 : 0 : 0);
    d.setFullYear(normalizedYear, resolved[3] - 1, resolved[4]);
    d.setHours(resolved[0], resolved[1], resolved[2]);
    const time2 = d.getTime();
    return (time2 / 1e3 >> 0) - Number(time2 < 0);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/strptime.js
  var isStringArray2 = (value, key2) => {
    const candidate = value[key2];
    return Array.isArray(candidate) && candidate.every((item) => typeof item === "string");
  };
  var isLcTime2 = (value) => isStringArray2(value, "a") && isStringArray2(value, "A") && isStringArray2(value, "b") && isStringArray2(value, "B") && typeof value.c === "string" && typeof value.r === "string" && typeof value.x === "string" && typeof value.X === "string";
  function strptime(dateStr, format) {
    const retObj = {
      tm_sec: 0,
      tm_min: 0,
      tm_hour: 0,
      tm_mday: 0,
      tm_mon: 0,
      tm_year: 0,
      tm_wday: 0,
      tm_yday: 0,
      unparsed: ""
    };
    let i = 0;
    let j = 0;
    let amPmOffset = 0;
    let prevHour = false;
    const _reset = function(dateObj, realMday) {
      const o = retObj;
      const d = dateObj;
      o.tm_sec = d.getUTCSeconds();
      o.tm_min = d.getUTCMinutes();
      o.tm_hour = d.getUTCHours();
      o.tm_mday = realMday === 0 ? realMday : d.getUTCDate();
      o.tm_mon = d.getUTCMonth();
      o.tm_year = d.getUTCFullYear() - 1900;
      o.tm_wday = realMday === 0 ? d.getUTCDay() > 0 ? d.getUTCDay() - 1 : 6 : d.getUTCDay();
      const jan1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      o.tm_yday = Math.ceil((d.getTime() - jan1.getTime()) / (1e3 * 60 * 60 * 24));
    };
    const _date = function() {
      const o = retObj;
      _reset(new Date(Date.UTC(o.tm_year + 1900, o.tm_mon, o.tm_mday || 1, o.tm_hour, o.tm_min, o.tm_sec)), o.tm_mday);
    };
    const _NWS = /\S/;
    const _WS = /\s/;
    const _aggregates = {
      c: "locale",
      D: "%m/%d/%y",
      F: "%y-%m-%d",
      r: "locale",
      R: "%H:%M",
      T: "%H:%M:%S",
      x: "locale",
      X: "locale"
    };
    const _pregQuote = function(str) {
      return str.replace(/([\\.+*?[^\]$(){}=!<>|:])/g, "\\$1");
    };
    setlocale("LC_ALL", 0);
    const lcTimeGroup = getPhpLocaleGroup("LC_TIME", "LC_TIME");
    if (!lcTimeGroup || !isLcTime2(lcTimeGroup)) {
      return false;
    }
    const lcTime = lcTimeGroup;
    while (/%[cDFhnrRtTxX]/.test(format)) {
      format = format.replace(/%([cDFhnrRtTxX])/g, function(_m0, m1) {
        var _a;
        const f = _aggregates[m1];
        if (f === void 0) {
          return m1;
        }
        return f === "locale" ? String((_a = lcTime[m1]) != null ? _a : "") : f;
      });
    }
    const _addNext = function(index, regex, cb) {
      const pattern = typeof regex === "string" ? new RegExp("^" + regex, "i") : regex;
      const check = dateStr.slice(index);
      const match = pattern.exec(check);
      if (!match) {
        throw new Error("No match in string");
      }
      const testNull = cb(...match);
      if (testNull === null) {
        throw new Error("No match in string");
      }
      return index + match[0].length;
    };
    const _addLocalized = function(index, formatChar, category) {
      const localized = lcTime[formatChar];
      if (!Array.isArray(localized)) {
        throw new Error("No match in string");
      }
      return _addNext(index, localized.map((entry) => _pregQuote(entry)).join("|"), function(m) {
        const matchIndex = localized.findIndex((entry) => new RegExp("^" + _pregQuote(m) + "$", "i").test(entry));
        if (matchIndex === -1) {
          return null;
        }
        retObj[category] = matchIndex;
        return matchIndex;
      });
    };
    for (i = 0, j = 0; i < format.length; i++) {
      if (format.charAt(i) === "%") {
        const literalPos = ["%", "n", "t"].indexOf(format.charAt(i + 1));
        if (literalPos !== -1) {
          if (["%", "\n", "	"].indexOf(dateStr.charAt(j)) === literalPos) {
            ++i;
            ++j;
            continue;
          }
          return false;
        }
        const formatChar = format.charAt(i + 1);
        try {
          switch (formatChar) {
            case "a":
            case "A":
              j = _addLocalized(j, formatChar, "tm_wday");
              break;
            case "h":
            case "b":
              j = _addLocalized(j, "b", "tm_mon");
              _date();
              break;
            case "B":
              j = _addLocalized(j, formatChar, "tm_mon");
              _date();
              break;
            case "C":
              j = _addNext(j, /^\d?\d/, function(d) {
                const year = (Number.parseInt(d, 10) - 19) * 100;
                retObj.tm_year = year;
                _date();
                if (!retObj.tm_yday) {
                  retObj.tm_yday = -1;
                }
              });
              break;
            case "d":
            case "e":
              j = _addNext(j, formatChar === "d" ? /^(0[1-9]|[1-2]\d|3[0-1])/ : /^([1-2]\d|3[0-1]|[1-9])/, function(d) {
                const dayMonth = Number.parseInt(d, 10);
                retObj.tm_mday = dayMonth;
                _date();
              });
              break;
            case "g":
              break;
            case "G":
              break;
            case "H":
              j = _addNext(j, /^([0-1]\d|2[0-3])/, function(d) {
                const hour = Number.parseInt(d, 10);
                retObj.tm_hour = hour;
              });
              break;
            case "l":
            case "I":
              j = _addNext(j, formatChar === "l" ? /^([1-9]|1[0-2])/ : /^(0[1-9]|1[0-2])/, function(d) {
                const hour = Number.parseInt(d, 10) - 1 + amPmOffset;
                retObj.tm_hour = hour;
                prevHour = true;
              });
              break;
            case "j":
              j = _addNext(j, /^(00[1-9]|0[1-9]\d|[1-2]\d\d|3[0-6][0-6])/, function(d) {
                const dayYear = Number.parseInt(d, 10) - 1;
                retObj.tm_yday = dayYear;
              });
              break;
            case "m":
              j = _addNext(j, /^(0[1-9]|1[0-2])/, function(d) {
                const month = Number.parseInt(d, 10) - 1;
                retObj.tm_mon = month;
                _date();
              });
              break;
            case "M":
              j = _addNext(j, /^[0-5]\d/, function(d) {
                const minute = Number.parseInt(d, 10);
                retObj.tm_min = minute;
              });
              break;
            case "P":
              return false;
            case "p":
              j = _addNext(j, /^(am|pm)/i, function(d) {
                amPmOffset = /a/.test(d) ? 0 : 12;
                if (prevHour) {
                  retObj.tm_hour += amPmOffset;
                }
              });
              break;
            case "s":
              j = _addNext(j, /^\d+/, function(d) {
                const timestamp = Number.parseInt(d, 10);
                const date2 = new Date(Date.UTC(timestamp * 1e3));
                _reset(date2, retObj.tm_mday);
              });
              break;
            case "S":
              j = _addNext(
                j,
                /^[0-5]\d/,
                // strptime also accepts 60-61 for some reason
                function(d) {
                  const second = Number.parseInt(d, 10);
                  retObj.tm_sec = second;
                }
              );
              break;
            case "u":
            case "w":
              j = _addNext(j, /^\d/, function(d) {
                retObj.tm_wday = Number(d) - (formatChar === "u" ? 1 : 0);
              });
              break;
            case "U":
            case "V":
            case "W":
              break;
            case "y":
              j = _addNext(j, /^\d?\d/, function(d) {
                const parsed = Number.parseInt(d, 10);
                const year = parsed >= 69 ? parsed : parsed + 100;
                retObj.tm_year = year;
                _date();
                if (!retObj.tm_yday) {
                  retObj.tm_yday = -1;
                }
              });
              break;
            case "Y":
              j = _addNext(j, /^\d{1,4}/, function(d) {
                const year = Number.parseInt(d, 10) - 1900;
                retObj.tm_year = year;
                _date();
                if (!retObj.tm_yday) {
                  retObj.tm_yday = -1;
                }
              });
              break;
            case "z":
              break;
            case "Z":
              break;
            default:
              throw new Error("Unrecognized formatting character in strptime()");
          }
        } catch (error) {
          if (error instanceof Error && error.message === "No match in string") {
            return false;
          }
        }
        ++i;
      } else if (format.charAt(i) !== dateStr.charAt(j)) {
        if (_WS.test(dateStr.charAt(j))) {
          j++;
          i--;
        } else if (_NWS.test(format.charAt(i))) {
          return false;
        }
      } else {
        j++;
      }
    }
    retObj.unparsed = dateStr.slice(j);
    return retObj;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/datetime/time.js
  function time() {
    return Math.floor((/* @__PURE__ */ new Date()).getTime() / 1e3);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/exec/escapeshellarg.js
  function escapeshellarg(arg) {
    if (arg.includes("\0")) {
      throw new Error("escapeshellarg(): Argument #1 ($arg) must not contain any null bytes");
    }
    let isWindows = false;
    if (typeof process !== "undefined" && process.platform) {
      isWindows = process.platform === "win32";
    }
    if (typeof window !== "undefined" && window.navigator.platform) {
      isWindows = window.navigator.platform.includes("Win");
    }
    if (isWindows) {
      return '"' + arg.replace(/(["%])/g, "^$1") + '"';
    } else {
      return "'" + arg.replace(/'/g, "'\\''") + "'";
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/filesystem/basename.js
  function basename(path, suffix) {
    let b = path;
    if (b.endsWith("/") || b.endsWith("\\")) {
      b = b.slice(0, -1);
    }
    b = b.replace(/^.*[/\\]/g, "");
    if (typeof suffix === "string" && b.endsWith(suffix)) {
      b = b.slice(0, -suffix.length);
    }
    return b;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/filesystem/dirname.js
  function dirname(path) {
    return path.replace(/\\/g, "/").replace(/\/[^/]*\/?$/, "");
  }

  // node-stub:fs
  var fs_default = {};

  // ../../workspace/dwf-libs-study/package/esm/php/filesystem/file_exists.js
  function file_exists(filename) {
    return fs_default.existsSync(filename);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/filesystem/file_get_contents.js
  function file_get_contents(url, _flags, _context, _offset, _maxLen) {
    return fs_default.readFileSync(url, "utf-8");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/filesystem/pathinfo.js
  function pathinfo(path, options) {
    var _a;
    const tmpArr = {};
    let basenameValue = null;
    let extensionValue = null;
    let filenameValue = null;
    if (!path) {
      return false;
    }
    const optionsInput = options != null ? options : "PATHINFO_ALL";
    const OPTS = {
      PATHINFO_DIRNAME: 1,
      PATHINFO_BASENAME: 2,
      PATHINFO_EXTENSION: 4,
      PATHINFO_FILENAME: 8,
      PATHINFO_ALL: 15
    };
    let resolvedOptions = 0;
    if (typeof optionsInput === "number") {
      resolvedOptions = optionsInput;
    } else {
      const optionList = Array.isArray(optionsInput) ? optionsInput : [optionsInput];
      for (const option of optionList) {
        const flag = OPTS[option];
        if (flag) {
          resolvedOptions = resolvedOptions | flag;
        }
      }
    }
    const _getExt = function(pathValue) {
      const str = pathValue + "";
      const dotP = str.lastIndexOf(".") + 1;
      return !dotP ? false : dotP !== str.length ? str.substr(dotP) : "";
    };
    if (resolvedOptions & OPTS.PATHINFO_DIRNAME) {
      const dirName = path.replace(/\\/g, "/").replace(/\/[^/]*\/?$/, "");
      tmpArr.dirname = dirName === path ? "." : dirName;
    }
    if (resolvedOptions & OPTS.PATHINFO_BASENAME) {
      if (basenameValue === null) {
        basenameValue = basename(path);
      }
      tmpArr.basename = basenameValue;
    }
    if (resolvedOptions & OPTS.PATHINFO_EXTENSION) {
      if (basenameValue === null) {
        basenameValue = basename(path);
      }
      if (extensionValue === null) {
        extensionValue = _getExt(basenameValue);
      }
      if (extensionValue !== false) {
        tmpArr.extension = extensionValue;
      }
    }
    if (resolvedOptions & OPTS.PATHINFO_FILENAME) {
      if (basenameValue === null) {
        basenameValue = basename(path);
      }
      if (extensionValue === null) {
        extensionValue = _getExt(basenameValue);
      }
      if (filenameValue === null) {
        filenameValue = basenameValue.slice(0, basenameValue.length - (extensionValue ? extensionValue.length + 1 : extensionValue === false ? 0 : 1));
      }
      tmpArr.filename = filenameValue;
    }
    const values = Object.values(tmpArr).filter((value) => typeof value === "string");
    if (values.length === 1) {
      return (_a = values[0]) != null ? _a : "";
    }
    return tmpArr;
  }

  // node-stub:path
  var path_default = {};

  // ../../workspace/dwf-libs-study/package/esm/php/filesystem/realpath.js
  function realpath(path) {
    if (typeof window === "undefined") {
      return path_default.normalize(path);
    }
    let hasProtocol = false;
    let parts = [];
    const href = window.location.href;
    let normalizedPath = String(path).replace("\\", "/");
    if (normalizedPath.includes("://")) {
      hasProtocol = true;
    }
    if (!hasProtocol) {
      normalizedPath = href.substring(0, href.lastIndexOf("/") + 1) + normalizedPath;
    }
    parts = normalizedPath.split("/");
    const resolvedParts = [];
    for (const part of parts) {
      if (part === ".") {
        continue;
      }
      if (part === "..") {
        if (resolvedParts.length > 3) {
          resolvedParts.pop();
        }
      } else {
        if (resolvedParts.length < 2 || part !== "") {
          resolvedParts.push(part);
        }
      }
    }
    return resolvedParts.join("/");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/funchand/call_user_func_array.js
  function call_user_func_array(cb, parameters) {
    let func;
    let scope = null;
    try {
      const resolved = resolvePhpCallable(cb, { invalidMessage: "invalid" });
      func = resolved.fn;
      scope = resolved.scope;
    } catch (e) {
    }
    if (!func && typeof cb === "string") {
      const globalCandidate = getPhpGlobalEntry(cb);
      if (isPhpCallable(globalCandidate)) {
        func = globalCandidate;
      }
    } else if (!func && Array.isArray(cb)) {
      if (typeof cb[0] === "string") {
        const globalScope = getPhpGlobalEntry(cb[0]);
        if (isObjectLike(globalScope) || typeof globalScope === "function") {
          const method2 = getPhpObjectEntry(globalScope, String(cb[1]));
          if (isPhpCallable(method2)) {
            func = method2;
          }
          scope = globalScope;
        }
      } else if (isObjectLike(cb[0]) || typeof cb[0] === "function") {
        const method2 = getPhpObjectEntry(cb[0], String(cb[1]));
        if (isPhpCallable(method2)) {
          func = method2;
        }
        scope = cb[0];
      }
    } else if (!func && isPhpCallable(cb)) {
      func = cb;
    }
    if (!func) {
      throw new Error(String(cb) + " is not a valid function");
    }
    return func.apply(scope, parameters);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/funchand/call_user_func.js
  function call_user_func(cb, ...parameters) {
    return call_user_func_array(cb, parameters);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/funchand/function_exists.js
  function function_exists(funcName) {
    return typeof getPhpGlobalCallable(funcName) === "function";
  }

  // ../../workspace/dwf-libs-study/package/esm/php/funchand/get_defined_functions.js
  function get_defined_functions() {
    ensurePhpRuntimeState();
    const arr = [];
    const already = {};
    const globalScope = getPhpGlobalScope();
    for (const i in globalScope) {
      try {
        const topLevelValue = globalScope[i];
        if (typeof topLevelValue === "function") {
          if (!already[i]) {
            already[i] = 1;
            arr.push(i);
          }
        } else if (typeof topLevelValue === "object" && topLevelValue !== null) {
          const nestedObject = toPhpArrayObject(topLevelValue);
          for (const j in nestedObject) {
            if (typeof nestedObject[j] === "function" && !already[j]) {
              already[j] = 1;
              arr.push(j);
            }
          }
        }
      } catch (_e) {
      }
    }
    return arr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/i18n/i18n_loc_set_default.js
  function i18n_loc_set_default(name2) {
    const runtime = ensurePhpRuntimeState();
    runtime.locales.en_US_POSIX = {
      sorting: function(left, right) {
        const str1 = String(left);
        const str2 = String(right);
        return str1 === str2 ? 0 : str1 > str2 ? 1 : -1;
      }
    };
    setPhpLocaleDefault(name2);
    return true;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/info/assert_options.js
  function assert_options(what, _value) {
    let iniKey;
    let defaultVal;
    switch (what) {
      case "ASSERT_ACTIVE":
        iniKey = "assert.active";
        defaultVal = 1;
        break;
      case "ASSERT_WARNING": {
        iniKey = "assert.warning";
        defaultVal = 1;
        let msg = "We have not yet implemented warnings for us to throw ";
        msg += "in JavaScript (assert_options())";
        throw new Error(msg);
      }
      case "ASSERT_BAIL":
        iniKey = "assert.bail";
        defaultVal = 0;
        break;
      case "ASSERT_QUIET_EVAL":
        iniKey = "assert.quiet_eval";
        defaultVal = 0;
        break;
      case "ASSERT_CALLBACK":
        iniKey = "assert.callback";
        defaultVal = null;
        break;
      default:
        throw new Error("Improper type for assert_options()");
    }
    const iniVal = ini_get(iniKey);
    return iniVal === "" ? defaultVal : iniVal;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/info/ini_set.js
  var isIniScalar = (value) => typeof value === "string" || typeof value === "number" || typeof value === "boolean" || value === null;
  var isIniObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
  var isIniArray = (value) => Array.isArray(value) && value.every((item) => isIniEntryValue(item));
  var isIniEntryValue = (value) => isIniScalar(value) || isIniObject(value) || isIniArray(value);
  var isIniValue = (value) => isIniEntryValue(value);
  function ini_set(varname, newvalue) {
    var _a;
    const runtime = ensurePhpRuntimeState();
    const entry = (_a = runtime.ini[varname]) != null ? _a : runtime.ini[varname] = {};
    const currentValue = entry.local_value;
    const oldval = typeof currentValue === "undefined" ? void 0 : isIniValue(currentValue) ? currentValue : void 0;
    let normalizedValue = newvalue;
    const lowerStr = String(newvalue).toLowerCase().trim();
    if (newvalue === true || lowerStr === "on" || lowerStr === "1") {
      normalizedValue = "on";
    }
    if (newvalue === false || lowerStr === "off" || lowerStr === "0") {
      normalizedValue = "off";
    }
    const setArrayValue = () => {
      if (typeof entry.local_value === "undefined") {
        entry.local_value = [normalizedValue];
        return;
      }
      if (Array.isArray(entry.local_value)) {
        entry.local_value.push(normalizedValue);
        return;
      }
      entry.local_value = [entry.local_value, normalizedValue];
    };
    switch (varname) {
      case "extension":
        setArrayValue();
        break;
      default:
        entry.local_value = normalizedValue;
        break;
    }
    return oldval;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/info/set_time_limit.js
  function set_time_limit(seconds) {
    setTimeout(function() {
      if (!getPhpRuntimeBoolean("timeoutStatus", false)) {
        setPhpRuntimeEntry("timeoutStatus", true);
      }
      throw new Error("Maximum execution time exceeded");
    }, seconds * 1e3);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/info/version_compare.js
  function version_compare(v1, v2, operator) {
    let compare = 0;
    const vm = {
      dev: -6,
      alpha: -5,
      a: -5,
      beta: -4,
      b: -4,
      RC: -3,
      rc: -3,
      "#": -2,
      p: 1,
      pl: 1
    };
    const _prepVersion = function(v) {
      let normalized = String(v).replace(/[_\-+]/g, ".");
      normalized = normalized.replace(/([^.\d]+)/g, ".$1.").replace(/\.{2,}/g, ".");
      return !normalized.length ? ["-8"] : normalized.split(".");
    };
    const _numVersion = function(v) {
      var _a;
      if (!v) {
        return 0;
      }
      return isNaN(Number(v)) ? (_a = vm[v]) != null ? _a : -7 : parseInt(v, 10);
    };
    const leftParts = _prepVersion(v1);
    const rightParts = _prepVersion(v2);
    const maxLength = Math.max(leftParts.length, rightParts.length);
    for (let i = 0; i < maxLength; i++) {
      if (leftParts[i] === rightParts[i]) {
        continue;
      }
      const left = _numVersion(leftParts[i]);
      const right = _numVersion(rightParts[i]);
      if (left < right) {
        compare = -1;
        break;
      } else if (left > right) {
        compare = 1;
        break;
      }
    }
    if (!operator) {
      return compare;
    }
    switch (operator) {
      case ">":
      case "gt":
        return compare > 0;
      case ">=":
      case "ge":
        return compare >= 0;
      case "<=":
      case "le":
        return compare <= 0;
      case "===":
      case "=":
      case "eq":
        return compare === 0;
      case "<>":
      case "!==":
      case "ne":
        return compare !== 0;
      case "":
      case "<":
      case "lt":
        return compare < 0;
      default:
        return null;
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/json/json_decode.js
  function json_decode(strJson) {
    const json = typeof JSON === "object" && JSON !== null ? JSON : null;
    const parse = json == null ? void 0 : json.parse;
    if (typeof parse !== "function") {
      setPhpRuntimeEntry("last_error_json", 4);
      return null;
    }
    try {
      const parsed = parse.call(json, strJson);
      setPhpRuntimeEntry("last_error_json", 0);
      return parsed;
    } catch (err) {
      if (!(err instanceof SyntaxError)) {
        throw new Error("Unexpected error type in json_decode()");
      }
      setPhpRuntimeEntry("last_error_json", 4);
      return null;
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/json/json_encode.js
  var isJsonObject = (value) => !Array.isArray(value);
  var unwrapBoxedJsonScalar = (value) => {
    if (value instanceof Number) {
      return Number(value.valueOf());
    }
    if (value instanceof String) {
      return String(value.valueOf());
    }
    if (value instanceof Boolean) {
      return Boolean(value.valueOf());
    }
    return value;
  };
  function json_encode(mixedVal) {
    const json = typeof JSON === "object" && JSON !== null ? JSON : null;
    let retVal;
    try {
      if (typeof json === "object" && json !== null) {
        const stringify = json.stringify;
        if (typeof stringify === "function") {
          let hasNonFiniteNumber = false;
          const replacer = (_key, value2) => {
            const normalizedValue = unwrapBoxedJsonScalar(value2);
            if (typeof normalizedValue === "number" && !Number.isFinite(normalizedValue)) {
              hasNonFiniteNumber = true;
            }
            return normalizedValue;
          };
          retVal = json.stringify(mixedVal, replacer);
          if (hasNonFiniteNumber) {
            throw new SyntaxError("json_encode_inf_or_nan");
          }
          if (retVal === void 0) {
            throw new SyntaxError("json_encode");
          }
          setPhpRuntimeEntry("last_error_json", 0);
          return retVal;
        }
      }
      const value = mixedVal;
      const quote = function(string) {
        const escapeChars = [
          "\0-",
          "\x7F-\x9F",
          "\xAD",
          "\u0600-\u0604",
          "\u070F",
          "\u17B4",
          "\u17B5",
          "\u200C-\u200F",
          "\u2028-\u202F",
          "\u2060-\u206F",
          "\uFEFF",
          "\uFFF0-\uFFFF"
        ].join("");
        const escapable = new RegExp('[\\"' + escapeChars + "]", "g");
        const meta = {
          // table of character substitutions
          "\b": "\\b",
          "	": "\\t",
          "\n": "\\n",
          "\f": "\\f",
          "\r": "\\r",
          '"': '\\"',
          "\\": "\\\\"
        };
        escapable.lastIndex = 0;
        return escapable.test(string) ? '"' + string.replace(escapable, function(a) {
          const c = meta[a];
          return typeof c === "string" ? c : "\\u" + ("0000" + a.charCodeAt(0).toString(16)).slice(-4);
        }) + '"' : '"' + string + '"';
      };
      const _str = function(key2, holder) {
        let gap = "";
        const indent = "    ";
        let i = 0;
        let k = "";
        let v = "";
        let length = 0;
        const mind = gap;
        let partial = [];
        let value2 = Array.isArray(holder) ? holder[Number(key2)] : holder[String(key2)];
        if (typeof value2 === "object" && value2 !== null) {
          if ("toJSON" in value2 && typeof value2.toJSON === "function") {
            value2 = value2.toJSON.call(value2, key2);
          }
        }
        value2 = unwrapBoxedJsonScalar(value2);
        switch (typeof value2) {
          case "string":
            return quote(value2);
          case "number":
            if (!isFinite(value2)) {
              throw new SyntaxError("json_encode_inf_or_nan");
            }
            return String(value2);
          case "boolean":
            return String(value2);
          case "object":
            if (!value2) {
              return "null";
            }
            gap += indent;
            partial = [];
            if (Array.isArray(value2)) {
              length = value2.length;
              for (i = 0; i < length; i += 1) {
                partial[i] = _str(i, value2) || "null";
              }
              v = partial.length === 0 ? "[]" : gap ? "[\n" + gap + partial.join(",\n" + gap) + "\n" + mind + "]" : "[" + partial.join(",") + "]";
              return v;
            }
            if (!isJsonObject(value2)) {
              throw new SyntaxError("json_encode");
            }
            for (const [entryKey] of Object.entries(value2)) {
              k = entryKey;
              v = _str(k, value2) || "";
              if (v) {
                partial.push(quote(k) + (gap ? ": " : ":") + v);
              }
            }
            v = partial.length === 0 ? "{}" : gap ? "{\n" + gap + partial.join(",\n" + gap) + "\n" + mind + "}" : "{" + partial.join(",") + "}";
            return v;
          case "undefined":
          case "function":
          default:
            throw new SyntaxError("json_encode");
        }
      };
      const encoded = _str("", {
        "": value
      });
      if (typeof encoded !== "string") {
        throw new SyntaxError("json_encode");
      }
      setPhpRuntimeEntry("last_error_json", 0);
      return encoded;
    } catch (err) {
      if (!(err instanceof SyntaxError)) {
        throw new Error("Unexpected error type in json_encode()");
      }
      setPhpRuntimeEntry("last_error_json", err.message === "json_encode_inf_or_nan" ? 7 : 4);
      return null;
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/json/json_last_error.js
  function json_last_error() {
    return getPhpRuntimeNumber("last_error_json", 0);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/abs.js
  function abs(mixedNumber) {
    return Math.abs(Number(mixedNumber)) || 0;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/acos.js
  function acos(arg) {
    return Math.acos(arg);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/acosh.js
  function acosh(arg) {
    return Math.log(arg + Math.sqrt(arg * arg - 1));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/asin.js
  function asin(arg) {
    return Math.asin(arg);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/asinh.js
  function asinh(arg) {
    return Math.log(arg + Math.sqrt(arg * arg + 1));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/atan.js
  function atan(arg) {
    return Math.atan(arg);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/atan2.js
  function atan2(y, x) {
    return Math.atan2(y, x);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/atanh.js
  function atanh(arg) {
    return 0.5 * Math.log((1 + arg) / (1 - arg));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/base_convert.js
  function base_convert(number, frombase, tobase) {
    return parseInt(number + "", frombase | 0).toString(tobase | 0);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/bindec.js
  function bindec(binaryString) {
    binaryString = (binaryString + "").replace(/[^01]/gi, "");
    return parseInt(binaryString, 2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/ceil.js
  function ceil(value) {
    return Math.ceil(value);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/cos.js
  function cos(arg) {
    return Math.cos(arg);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/cosh.js
  function cosh(arg) {
    return (Math.exp(arg) + Math.exp(-arg)) / 2;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/decbin.js
  function decbin(number) {
    let normalized = parseInt(String(number), 10);
    if (normalized < 0) {
      normalized = 4294967295 + normalized + 1;
    }
    return normalized.toString(2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/dechex.js
  function dechex(number) {
    let normalized = parseInt(String(number), 10);
    if (normalized < 0) {
      normalized = 4294967295 + normalized + 1;
    }
    return normalized.toString(16);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/decoct.js
  function decoct(number) {
    let normalized = parseInt(String(number), 10);
    if (normalized < 0) {
      normalized = 4294967295 + normalized + 1;
    }
    return normalized.toString(8);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/deg2rad.js
  function deg2rad(angle) {
    return angle * 0.017453292519943295;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/exp.js
  function exp(arg) {
    return Math.exp(arg);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/expm1.js
  function expm1(x) {
    return x < 1e-5 && x > -1e-5 ? x + 0.5 * x * x : Math.exp(x) - 1;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/floor.js
  function floor(value) {
    return Math.floor(value);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/fmod.js
  function fmod(x, y) {
    var _a, _b, _c, _d;
    let tmp;
    let tmp2;
    let p = 0;
    let pY = 0;
    let l = 0;
    let l2 = 0;
    const normalizedX = Number(x);
    const normalizedY = Number(y);
    tmp = normalizedX.toExponential().match(/^.\.?(.*)e(.+)$/);
    if (!tmp) {
      return NaN;
    }
    p = Number.parseInt((_a = tmp[2]) != null ? _a : "0", 10) - ((_b = tmp[1]) != null ? _b : "").length;
    tmp = normalizedY.toExponential().match(/^.\.?(.*)e(.+)$/);
    if (!tmp) {
      return NaN;
    }
    pY = Number.parseInt((_c = tmp[2]) != null ? _c : "0", 10) - ((_d = tmp[1]) != null ? _d : "").length;
    if (pY > p) {
      p = pY;
    }
    tmp2 = normalizedX % normalizedY;
    if (p < -100 || p > 20) {
      l = Math.round(Math.log(tmp2) / Math.log(10));
      l2 = Math.pow(10, l);
      return Number((tmp2 / l2).toFixed(l - p)) * l2;
    } else {
      return parseFloat(tmp2.toFixed(Math.abs(p)));
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/getrandmax.js
  function getrandmax() {
    return 2147483647;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/hexdec.js
  function hexdec(hexString) {
    hexString = (hexString + "").replace(/[^a-f0-9]/gi, "");
    return parseInt(hexString, 16);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/hypot.js
  function hypot(x, y) {
    const left = Math.abs(Number(x));
    const right = Math.abs(Number(y));
    let t = Math.min(left, right);
    const max2 = Math.max(left, right);
    t = t / max2;
    return max2 * Math.sqrt(1 + t * t) || null;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/is_finite.js
  function is_finite(val) {
    let warningType = "";
    if (val === Infinity || val === -Infinity) {
      return false;
    }
    if (typeof val === "object") {
      warningType = Array.isArray(val) ? "array" : "object";
    } else if (typeof val === "string" && !/^[+-]?\d/.test(val)) {
      warningType = "string";
    }
    if (warningType) {
      const msg = "Warning: is_finite() expects parameter 1 to be double, " + warningType + " given";
      throw new Error(msg);
    }
    return true;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/is_infinite.js
  function is_infinite(val) {
    let warningType = "";
    if (val === Infinity || val === -Infinity) {
      return true;
    }
    if (typeof val === "object") {
      warningType = Array.isArray(val) ? "array" : "object";
    } else if (typeof val === "string" && !/^[+-]?\d/.test(val)) {
      warningType = "string";
    }
    if (warningType) {
      const msg = "Warning: is_infinite() expects parameter 1 to be double, " + warningType + " given";
      throw new Error(msg);
    }
    return false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/is_nan.js
  function is_nan(val) {
    let warningType = "";
    if (typeof val === "number" && isNaN(val)) {
      return true;
    }
    if (typeof val === "object") {
      warningType = Array.isArray(val) ? "array" : "object";
    } else if (typeof val === "string" && !/^[+-]?\d/.test(val)) {
      warningType = "string";
    }
    if (warningType) {
      throw new Error("Warning: is_nan() expects parameter 1 to be double, " + warningType + " given");
    }
    return false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/lcg_value.js
  function lcg_value() {
    return Math.random();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/log.js
  function log(arg, base) {
    return typeof base === "undefined" ? Math.log(arg) : Math.log(arg) / Math.log(base);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/log10.js
  function log10(arg) {
    return Math.log(arg) / 2.302585092994046;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/log1p.js
  function log1p(x) {
    let ret = 0;
    const n = 50;
    if (x <= -1) {
      return "-INF";
    }
    if (x < 0 || x > 1) {
      return Math.log(1 + x);
    }
    for (let i = 1; i < n; i++) {
      ret += Math.pow(-x, i) / i;
    }
    return -ret;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/max.js
  var isCollection = (value) => typeof value === "object" && value !== null;
  var objectToArray = (value) => {
    if (Array.isArray(value)) {
      return value;
    }
    const converted = Object.values(value).filter((item) => typeof item !== "undefined");
    return converted;
  };
  var compareValues = (current2, next2) => {
    const currentNum = Number(current2);
    const nextNum = Number(next2);
    if (current2 === next2) {
      return 0;
    }
    if (isCollection(current2)) {
      if (isCollection(next2)) {
        const currentArray = objectToArray(current2);
        const nextArray = objectToArray(next2);
        if (nextArray.length > currentArray.length) {
          return 1;
        }
        if (nextArray.length < currentArray.length) {
          return -1;
        }
        for (let index = 0; index < currentArray.length; index += 1) {
          const currentItem = currentArray[index];
          const nextItem = nextArray[index];
          if (typeof currentItem === "undefined" || typeof nextItem === "undefined") {
            continue;
          }
          const comparison = compareValues(currentItem, nextItem);
          if (comparison !== 0) {
            return comparison;
          }
        }
        return 0;
      }
      return -1;
    }
    if (isCollection(next2)) {
      return 1;
    }
    if (Number.isNaN(nextNum) && !Number.isNaN(currentNum)) {
      if (current2 === 0) {
        return 0;
      }
      return currentNum < 0 ? 1 : -1;
    }
    if (Number.isNaN(currentNum) && !Number.isNaN(nextNum)) {
      if (next2 === 0) {
        return 0;
      }
      return nextNum > 0 ? 1 : -1;
    }
    if (typeof current2 === "string" && typeof next2 === "string" && Number.isNaN(currentNum) && Number.isNaN(nextNum)) {
      return next2 > current2 ? 1 : -1;
    }
    return nextNum > currentNum ? 1 : -1;
  };
  function max(...args) {
    if (args.length === 0) {
      throw new Error("At least one value should be passed to max()");
    }
    let values;
    if (args.length === 1) {
      const only = args[0];
      if (typeof only === "undefined" || !isCollection(only)) {
        throw new Error("Wrong parameter count for max()");
      }
      values = objectToArray(only);
      if (values.length === 0) {
        throw new Error("Array must contain at least one element for max()");
      }
    } else {
      values = args;
    }
    const first = values[0];
    if (typeof first === "undefined") {
      throw new Error("Array must contain at least one element for max()");
    }
    let result = first;
    for (let index = 1; index < values.length; index += 1) {
      const candidate = values[index];
      if (typeof candidate === "undefined") {
        continue;
      }
      if (compareValues(result, candidate) === 1) {
        result = candidate;
      }
    }
    return result;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/min.js
  var isCollection2 = (value) => typeof value === "object" && value !== null;
  var objectToArray2 = (value) => {
    if (Array.isArray(value)) {
      return value;
    }
    const converted = Object.values(value).filter((item) => typeof item !== "undefined");
    return converted;
  };
  var compareValues2 = (current2, next2) => {
    const currentNum = Number(current2);
    const nextNum = Number(next2);
    if (current2 === next2) {
      return 0;
    }
    if (isCollection2(current2)) {
      if (isCollection2(next2)) {
        const currentArray = objectToArray2(current2);
        const nextArray = objectToArray2(next2);
        if (nextArray.length > currentArray.length) {
          return 1;
        }
        if (nextArray.length < currentArray.length) {
          return -1;
        }
        for (let index = 0; index < currentArray.length; index += 1) {
          const currentItem = currentArray[index];
          const nextItem = nextArray[index];
          if (typeof currentItem === "undefined" || typeof nextItem === "undefined") {
            continue;
          }
          const comparison = compareValues2(currentItem, nextItem);
          if (comparison !== 0) {
            return comparison;
          }
        }
        return 0;
      }
      return -1;
    }
    if (isCollection2(next2)) {
      return 1;
    }
    if (Number.isNaN(nextNum) && !Number.isNaN(currentNum)) {
      if (current2 === 0) {
        return 0;
      }
      return currentNum < 0 ? 1 : -1;
    }
    if (Number.isNaN(currentNum) && !Number.isNaN(nextNum)) {
      if (next2 === 0) {
        return 0;
      }
      return nextNum > 0 ? 1 : -1;
    }
    if (typeof current2 === "string" && typeof next2 === "string" && Number.isNaN(currentNum) && Number.isNaN(nextNum)) {
      return next2 > current2 ? 1 : -1;
    }
    return nextNum > currentNum ? 1 : -1;
  };
  function min(...args) {
    if (args.length === 0) {
      throw new Error("At least one value should be passed to min()");
    }
    let values;
    if (args.length === 1) {
      const only = args[0];
      if (typeof only === "undefined" || !isCollection2(only)) {
        throw new Error("Wrong parameter count for min()");
      }
      values = objectToArray2(only);
      if (values.length === 0) {
        throw new Error("Array must contain at least one element for min()");
      }
    } else {
      values = args;
    }
    const first = values[0];
    if (typeof first === "undefined") {
      throw new Error("Array must contain at least one element for min()");
    }
    let result = first;
    for (let index = 1; index < values.length; index += 1) {
      const candidate = values[index];
      if (typeof candidate === "undefined") {
        continue;
      }
      if (compareValues2(result, candidate) === -1) {
        result = candidate;
      }
    }
    return result;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/mt_getrandmax.js
  function mt_getrandmax() {
    return 2147483647;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/mt_rand.js
  function mt_rand(...providedArgs) {
    const [min2, max2] = providedArgs;
    let minValue;
    let maxValue;
    if (providedArgs.length === 0) {
      minValue = 0;
      maxValue = 2147483647;
    } else if (providedArgs.length === 1) {
      throw new Error("Warning: mt_rand() expects exactly 2 parameters, 1 given");
    } else {
      minValue = Number.parseInt(String(min2), 10);
      maxValue = Number.parseInt(String(max2), 10);
    }
    return Math.floor(Math.random() * (maxValue - minValue + 1)) + minValue;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/octdec.js
  function octdec(octString) {
    octString = (octString + "").replace(/[^0-7]/gi, "");
    return parseInt(octString, 8);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/pi.js
  function pi() {
    return 3.141592653589793;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/pow.js
  function pow(base, exp2) {
    return Number(Math.pow(base, exp2).toPrecision(15));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/rad2deg.js
  function rad2deg(angle) {
    return angle * 57.29577951308232;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/rand.js
  function rand(...providedArgs) {
    const [min2, max2] = providedArgs;
    let minValue;
    let maxValue;
    if (providedArgs.length === 0) {
      minValue = 0;
      maxValue = 2147483647;
    } else if (providedArgs.length === 1) {
      throw new Error("Warning: rand() expects exactly 2 parameters, 1 given");
    } else {
      minValue = Number(min2);
      maxValue = Number(max2);
    }
    return Math.floor(Math.random() * (maxValue - minValue + 1)) + minValue;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/_helpers/_php_cast_int.js
  function _php_cast_int(value) {
    if (typeof value === "number") {
      if (isNaN(value) || !isFinite(value)) {
        return 0;
      }
      return value < 0 ? Math.ceil(value) : Math.floor(value);
    }
    if (typeof value === "string") {
      return parseInt(value, 10) || 0;
    }
    return +!!value;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/_helpers/_php_cast_float.js
  function _php_cast_float(value) {
    if (typeof value === "number") {
      return value;
    }
    if (typeof value === "string") {
      return parseFloat(value) || 0;
    }
    return _php_cast_int(value);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/round.js
  function roundToInt(value, mode) {
    let tmp = Math.floor(Math.abs(value) + 0.5);
    if (mode === "PHP_ROUND_HALF_DOWN" && value === tmp - 0.5 || mode === "PHP_ROUND_HALF_EVEN" && value === 0.5 + 2 * Math.floor(tmp / 2) || mode === "PHP_ROUND_HALF_ODD" && value === 0.5 + 2 * Math.floor(tmp / 2) - 1) {
      tmp -= 1;
    }
    return value < 0 ? -tmp : tmp;
  }
  function round(value, precision = 0, mode = "PHP_ROUND_HALF_UP") {
    let p;
    value = _php_cast_float(value);
    precision = _php_cast_int(precision);
    p = Math.pow(10, precision);
    if (isNaN(value) || !isFinite(value)) {
      return value;
    }
    if (Math.trunc(value) === value && precision >= 0) {
      return value;
    }
    const preRoundPrecision = 14 - Math.floor(Math.log10(Math.abs(value)));
    if (preRoundPrecision > precision && preRoundPrecision - 15 < precision) {
      value = roundToInt(value * Math.pow(10, preRoundPrecision), mode);
      value /= Math.pow(10, Math.abs(precision - preRoundPrecision));
    } else {
      value *= p;
    }
    value = roundToInt(value, mode);
    return value / p;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/sin.js
  function sin(arg) {
    return Math.sin(arg);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/sinh.js
  function sinh(arg) {
    return (Math.exp(arg) - Math.exp(-arg)) / 2;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/sqrt.js
  function sqrt(arg) {
    return Math.sqrt(arg);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/tan.js
  function tan(arg) {
    return Math.tan(arg);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/math/tanh.js
  function tanh(arg) {
    return 1 - 2 / (Math.exp(2 * arg) + 1);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/misc/pack.js
  function pack(format, ...inputArgs) {
    var _a, _b, _c, _d, _e;
    let formatPointer = 0;
    let argumentPointer = 0;
    let result = "";
    let argument = "";
    let i = 0;
    let r = [];
    let instruction = "";
    let quantifier = 1;
    let word = "";
    let precisionBits = 0;
    let exponentBits = 0;
    let extraNullCount = 0;
    let bias = 0;
    let minExp = 0;
    let maxExp = 0;
    let minUnnormExp = 0;
    let status = 0;
    let exp2 = 0;
    let len = 0;
    let bin = [];
    let signal = 0;
    let n = 0;
    let intPart = 0;
    let floatPart = 0;
    let lastBit = 0;
    let rounded = 0;
    let j = 0;
    let k = 0;
    let tmpResult = "";
    const getRemainingArgumentCount = () => inputArgs.length - argumentPointer;
    const getCurrentArgument = () => inputArgs[argumentPointer];
    const getCurrentNumericArgument = () => {
      var _a2;
      return Number((_a2 = getCurrentArgument()) != null ? _a2 : 0);
    };
    const getBin = (index) => {
      var _a2;
      return (_a2 = bin[index]) != null ? _a2 : 0;
    };
    while (formatPointer < format.length) {
      instruction = format.charAt(formatPointer);
      let quantifierText = "";
      formatPointer++;
      while (formatPointer < format.length && /[\d*]/.test(format.charAt(formatPointer))) {
        quantifierText += format.charAt(formatPointer);
        formatPointer++;
      }
      if (quantifierText === "") {
        quantifier = 1;
      } else if (quantifierText === "*") {
        quantifier = "*";
      } else {
        quantifier = Number.parseInt(quantifierText, 10);
      }
      switch (instruction) {
        case "a":
        case "A": {
          if (typeof getCurrentArgument() === "undefined") {
            throw new Error("Warning:  pack() Type " + instruction + ": not enough arguments");
          }
          argument = String(getCurrentArgument());
          const argString = String(argument);
          const count2 = quantifier === "*" ? argString.length : quantifier;
          for (i = 0; i < count2; i++) {
            if (typeof argString[i] === "undefined") {
              if (instruction === "a") {
                result += String.fromCharCode(0);
              } else {
                result += " ";
              }
            } else {
              result += argString[i];
            }
          }
          argumentPointer++;
          break;
        }
        case "h":
        case "H": {
          if (typeof getCurrentArgument() === "undefined") {
            throw new Error("Warning: pack() Type " + instruction + ": not enough arguments");
          }
          argument = String(getCurrentArgument());
          const argString = String(argument);
          const count2 = quantifier === "*" ? argString.length : quantifier;
          if (count2 > argString.length) {
            throw new Error("Warning: pack() Type " + instruction + ": not enough characters in string");
          }
          for (i = 0; i < count2; i += 2) {
            const first = (_a = argString[i]) != null ? _a : "";
            const second = i + 1 >= count2 || typeof argString[i + 1] === "undefined" ? "0" : (_b = argString[i + 1]) != null ? _b : "0";
            word = first + second;
            if (instruction === "h") {
              word = ((_c = word[1]) != null ? _c : "0") + ((_d = word[0]) != null ? _d : "0");
            }
            result += String.fromCharCode(Number.parseInt(word, 16));
          }
          argumentPointer++;
          break;
        }
        case "c":
        case "C": {
          const count2 = quantifier === "*" ? getRemainingArgumentCount() : quantifier;
          if (count2 > getRemainingArgumentCount()) {
            throw new Error("Warning:  pack() Type " + instruction + ": too few arguments");
          }
          for (i = 0; i < count2; i++) {
            result += String.fromCharCode(getCurrentNumericArgument());
            argumentPointer++;
          }
          break;
        }
        case "s":
        case "S":
        case "v": {
          const count2 = quantifier === "*" ? getRemainingArgumentCount() : quantifier;
          if (count2 > getRemainingArgumentCount()) {
            throw new Error("Warning:  pack() Type " + instruction + ": too few arguments");
          }
          for (i = 0; i < count2; i++) {
            const value = getCurrentNumericArgument();
            result += String.fromCharCode(value & 255);
            result += String.fromCharCode(value >> 8 & 255);
            argumentPointer++;
          }
          break;
        }
        case "n": {
          const count2 = quantifier === "*" ? getRemainingArgumentCount() : quantifier;
          if (count2 > getRemainingArgumentCount()) {
            throw new Error("Warning: pack() Type " + instruction + ": too few arguments");
          }
          for (i = 0; i < count2; i++) {
            const value = getCurrentNumericArgument();
            result += String.fromCharCode(value >> 8 & 255);
            result += String.fromCharCode(value & 255);
            argumentPointer++;
          }
          break;
        }
        case "i":
        case "I":
        case "l":
        case "L":
        case "V": {
          const count2 = quantifier === "*" ? getRemainingArgumentCount() : quantifier;
          if (count2 > getRemainingArgumentCount()) {
            throw new Error("Warning:  pack() Type " + instruction + ": too few arguments");
          }
          for (i = 0; i < count2; i++) {
            const value = getCurrentNumericArgument();
            result += String.fromCharCode(value & 255);
            result += String.fromCharCode(value >> 8 & 255);
            result += String.fromCharCode(value >> 16 & 255);
            result += String.fromCharCode(value >> 24 & 255);
            argumentPointer++;
          }
          break;
        }
        case "N": {
          const count2 = quantifier === "*" ? getRemainingArgumentCount() : quantifier;
          if (count2 > getRemainingArgumentCount()) {
            throw new Error("Warning: pack() Type " + instruction + ": too few arguments");
          }
          for (i = 0; i < count2; i++) {
            const value = getCurrentNumericArgument();
            result += String.fromCharCode(value >> 24 & 255);
            result += String.fromCharCode(value >> 16 & 255);
            result += String.fromCharCode(value >> 8 & 255);
            result += String.fromCharCode(value & 255);
            argumentPointer++;
          }
          break;
        }
        case "f":
        case "d": {
          precisionBits = 23;
          exponentBits = 8;
          if (instruction === "d") {
            precisionBits = 52;
            exponentBits = 11;
          }
          const count2 = quantifier === "*" ? getRemainingArgumentCount() : quantifier;
          if (count2 > getRemainingArgumentCount()) {
            throw new Error("Warning:  pack() Type " + instruction + ": too few arguments");
          }
          for (i = 0; i < count2; i++) {
            argument = String((_e = getCurrentArgument()) != null ? _e : "");
            bias = Math.pow(2, exponentBits - 1) - 1;
            minExp = -bias + 1;
            maxExp = bias;
            minUnnormExp = minExp - precisionBits;
            n = Number.parseFloat(String(argument));
            status = Number.isNaN(n) || n === -Infinity || n === Infinity ? n : 0;
            exp2 = 0;
            len = 2 * bias + 1 + precisionBits + 3;
            bin = new Array(len);
            signal = (n = status !== 0 ? 0 : n) < 0 ? 1 : 0;
            n = Math.abs(n);
            intPart = Math.floor(n);
            floatPart = n - intPart;
            for (k = len; k; ) {
              bin[--k] = 0;
            }
            for (k = bias + 2; intPart && k; ) {
              bin[--k] = intPart % 2;
              intPart = Math.floor(intPart / 2);
            }
            for (k = bias + 1; floatPart > 0 && k; --floatPart) {
              bin[++k] = Number((floatPart *= 2) >= 1);
            }
            for (k = -1; ++k < len && !getBin(k); ) {
            }
            const key2 = (lastBit = precisionBits - 1 + (k = (exp2 = bias + 1 - k) >= minExp && exp2 <= maxExp ? k + 1 : bias + 1 - (exp2 = minExp - 1))) + 1;
            if (getBin(key2)) {
              if (!(rounded = getBin(lastBit))) {
                for (j = lastBit + 2; !rounded && j < len; rounded = getBin(j++)) {
                }
              }
              for (j = lastBit + 1; rounded && --j >= 0; (bin[j] = Number(!getBin(j))) && (rounded = 0)) {
              }
            }
            for (k = k - 2 < 0 ? -1 : k - 3; ++k < len && !getBin(k); ) {
            }
            if ((exp2 = bias + 1 - k) >= minExp && exp2 <= maxExp) {
              ++k;
            } else if (exp2 < minExp) {
              if (exp2 !== bias + 1 - len && exp2 < minUnnormExp) {
              }
              k = bias + 1 - (exp2 = minExp - 1);
            }
            if (intPart || status !== 0) {
              exp2 = maxExp + 1;
              k = bias + 2;
              if (status === -Infinity) {
                signal = 1;
              } else if (Number.isNaN(status)) {
                bin[k] = 1;
              }
            }
            n = Math.abs(exp2 + bias);
            tmpResult = "";
            for (j = exponentBits + 1; --j; ) {
              tmpResult = n % 2 + tmpResult;
              n >>= 1;
            }
            n = 0;
            j = 0;
            k = (tmpResult = (signal ? "1" : "0") + tmpResult + bin.slice(k, k + precisionBits).join("")).length;
            r = [];
            for (; k; ) {
              n += (1 << j) * Number(tmpResult.charAt(--k));
              if (j === 7) {
                r.push(String.fromCharCode(n));
                n = 0;
              }
              j = (j + 1) % 8;
            }
            r.push(n ? String.fromCharCode(n) : "");
            result += r.join("");
            argumentPointer++;
          }
          break;
        }
        case "x": {
          if (quantifier === "*") {
            throw new Error("Warning: pack(): Type x: '*' ignored");
          }
          for (i = 0; i < quantifier; i++) {
            result += String.fromCharCode(0);
          }
          break;
        }
        case "X": {
          if (quantifier === "*") {
            throw new Error("Warning: pack(): Type X: '*' ignored");
          }
          for (i = 0; i < quantifier; i++) {
            if (result.length === 0) {
              throw new Error("Warning: pack(): Type X: outside of string");
            }
            result = result.slice(0, -1);
          }
          break;
        }
        case "@": {
          if (quantifier === "*") {
            throw new Error("Warning: pack(): Type X: '*' ignored");
          }
          if (quantifier > result.length) {
            extraNullCount = quantifier - result.length;
            for (i = 0; i < extraNullCount; i++) {
              result += String.fromCharCode(0);
            }
          }
          if (quantifier < result.length) {
            result = result.slice(0, quantifier);
          }
          break;
        }
        default:
          throw new Error("Warning: pack() Type " + instruction + ": invalid format code");
      }
    }
    if (argumentPointer < inputArgs.length) {
      throw new Error("Warning: pack(): " + (inputArgs.length - argumentPointer) + " arguments unused");
    }
    return result;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/misc/uniqid.js
  function uniqid(prefix, moreEntropy) {
    const normalizedPrefix = prefix != null ? prefix : "";
    let retId = "";
    const formatSeed = (seed, reqWidth) => {
      const hexSeed = Number.parseInt(String(seed), 10).toString(16);
      if (reqWidth < hexSeed.length) {
        return hexSeed.slice(hexSeed.length - reqWidth);
      }
      if (reqWidth > hexSeed.length) {
        return new Array(1 + (reqWidth - hexSeed.length)).join("0") + hexSeed;
      }
      return hexSeed;
    };
    let uniqidSeed = getPhpRuntimeNumber("uniqidSeed", Math.floor(Math.random() * 123456789));
    uniqidSeed++;
    setPhpRuntimeEntry("uniqidSeed", uniqidSeed);
    retId = normalizedPrefix;
    retId += formatSeed(Number.parseInt(String((/* @__PURE__ */ new Date()).getTime() / 1e3), 10), 8);
    retId += formatSeed(uniqidSeed, 5);
    if (moreEntropy) {
      retId += (Math.random() * 10).toFixed(8).toString();
    }
    return retId;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/misc/unpack.js
  var STRING_CODES = /* @__PURE__ */ new Set(["a", "A", "h", "H"]);
  function toByteArray(input) {
    return Uint8Array.from(Array.from(input, (char) => char.charCodeAt(0) & 255));
  }
  function parseFormat(format) {
    var _a, _b;
    const segments = String(format).split("/").map((segment) => segment.trim()).filter(Boolean);
    const parsed = [];
    for (const segment of segments) {
      const code = (_a = segment[0]) != null ? _a : "";
      if (!/[aAhHcCsSvVnNiIlLfdxX@CN]/.test(code)) {
        return null;
      }
      let cursor = 1;
      let quantifierText = "";
      while (cursor < segment.length && /[\d*]/.test((_b = segment[cursor]) != null ? _b : "")) {
        quantifierText += segment[cursor];
        cursor += 1;
      }
      const label = segment.slice(cursor);
      const quantifier = quantifierText === "" ? 1 : quantifierText === "*" ? "*" : Number.parseInt(quantifierText, 10);
      if (typeof quantifier === "number" && (!Number.isFinite(quantifier) || quantifier < 0)) {
        return null;
      }
      parsed.push({ code, quantifier, label });
    }
    return parsed;
  }
  function resolveCount(quantifier, cursor, bytesPerValue, totalLength) {
    if (quantifier !== "*") {
      return quantifier;
    }
    if (bytesPerValue <= 0) {
      return 0;
    }
    return Math.floor((totalLength - cursor) / bytesPerValue);
  }
  function addResult(target, nextNumericKey, label, index, count2, value) {
    if (label) {
      const key2 = count2 === 1 && index === 0 ? label : `${label}${index + 1}`;
      target[key2] = value;
      return;
    }
    target[String(nextNumericKey.value)] = value;
    nextNumericKey.value += 1;
  }
  function readUInt16(bytes, cursor, littleEndian) {
    return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint16(cursor, littleEndian);
  }
  function readInt16(bytes, cursor, littleEndian) {
    return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getInt16(cursor, littleEndian);
  }
  function readUInt32(bytes, cursor, littleEndian) {
    return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(cursor, littleEndian);
  }
  function readInt32(bytes, cursor, littleEndian) {
    return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getInt32(cursor, littleEndian);
  }
  function unpack(format, data) {
    var _a, _b, _c, _d, _e;
    const parsed = parseFormat(format);
    if (!parsed) {
      return false;
    }
    const bytes = toByteArray(String(data));
    const out = {};
    const nextNumericKey = { value: 1 };
    let cursor = 0;
    for (const segment of parsed) {
      const { code, quantifier, label } = segment;
      if (code === "x") {
        const count3 = quantifier === "*" ? bytes.length - cursor : quantifier;
        cursor += count3;
        if (cursor > bytes.length) {
          return false;
        }
        continue;
      }
      if (code === "X") {
        const count3 = quantifier === "*" ? cursor : quantifier;
        cursor -= count3;
        if (cursor < 0) {
          return false;
        }
        continue;
      }
      if (code === "@") {
        cursor = quantifier === "*" ? bytes.length : quantifier;
        if (cursor < 0 || cursor > bytes.length) {
          return false;
        }
        continue;
      }
      if (STRING_CODES.has(code)) {
        const nibbleMode = code === "h" || code === "H";
        const unitSize = nibbleMode ? 0.5 : 1;
        const requested = quantifier === "*" ? nibbleMode ? (bytes.length - cursor) * 2 : bytes.length - cursor : quantifier;
        if (!Number.isFinite(requested) || requested < 0) {
          return false;
        }
        if (nibbleMode) {
          const byteCount = Math.ceil(requested * unitSize);
          if (cursor + byteCount > bytes.length) {
            return false;
          }
          let hex = "";
          for (let i = 0; i < byteCount; i++) {
            const pair = ((_a = bytes[cursor + i]) != null ? _a : 0).toString(16).padStart(2, "0");
            hex += code === "h" ? `${(_b = pair[1]) != null ? _b : "0"}${(_c = pair[0]) != null ? _c : "0"}` : pair;
          }
          addResult(out, nextNumericKey, label, 0, 1, hex.slice(0, requested));
          cursor += byteCount;
          continue;
        }
        if (cursor + requested > bytes.length) {
          return false;
        }
        const chunk = String.fromCharCode(...bytes.slice(cursor, cursor + requested));
        const normalized = code === "a" ? chunk.replace(/\0+$/g, "") : chunk.replace(/[\0 ]+$/g, "");
        addResult(out, nextNumericKey, label, 0, 1, normalized);
        cursor += requested;
        continue;
      }
      let bytesPerValue = 1;
      switch (code) {
        case "s":
        case "S":
        case "v":
        case "n":
          bytesPerValue = 2;
          break;
        case "i":
        case "I":
        case "l":
        case "L":
        case "V":
        case "N":
        case "f":
          bytesPerValue = 4;
          break;
        case "d":
          bytesPerValue = 8;
          break;
        default:
          bytesPerValue = 1;
          break;
      }
      const count2 = resolveCount(quantifier, cursor, bytesPerValue, bytes.length);
      for (let i = 0; i < count2; i++) {
        if (cursor + bytesPerValue > bytes.length) {
          return false;
        }
        let value;
        switch (code) {
          case "c": {
            const byte = (_d = bytes[cursor]) != null ? _d : 0;
            value = byte > 127 ? byte - 256 : byte;
            break;
          }
          case "C":
            value = (_e = bytes[cursor]) != null ? _e : 0;
            break;
          case "s":
            value = readInt16(bytes, cursor, true);
            break;
          case "S":
          case "v":
            value = readUInt16(bytes, cursor, true);
            break;
          case "n":
            value = readUInt16(bytes, cursor, false);
            break;
          case "i":
          case "l":
            value = readInt32(bytes, cursor, true);
            break;
          case "I":
          case "L":
          case "V":
            value = readUInt32(bytes, cursor, true);
            break;
          case "N":
            value = readUInt32(bytes, cursor, false);
            break;
          case "f":
            value = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getFloat32(cursor, true);
            break;
          case "d":
            value = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getFloat64(cursor, true);
            break;
          default:
            return false;
        }
        addResult(out, nextNumericKey, label, i, count2, value);
        cursor += bytesPerValue;
      }
    }
    return out;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/net-gopher/gopher_parsedir.js
  function gopher_parsedir(dirent) {
    var _a, _b, _c, _d, _e;
    const entryPattern = /^(.)([^\t]*)\t([^\t]*)\t([^\t]*)\t([^\t]*)\r\n$/;
    const entry = dirent.match(entryPattern);
    if (entry === null) {
      throw new Error("Could not parse the directory entry");
    }
    let type = (_a = entry[1]) != null ? _a : "";
    switch (type) {
      case "i":
        type = 255;
        break;
      case "1":
        type = 1;
        break;
      case "0":
        type = 0;
        break;
      case "4":
        type = 4;
        break;
      case "5":
        type = 5;
        break;
      case "6":
        type = 6;
        break;
      case "9":
        type = 9;
        break;
      case "h":
        type = 254;
        break;
      default:
        return {
          type: -1,
          data: dirent
        };
    }
    return {
      type,
      title: (_b = entry[2]) != null ? _b : "",
      path: (_c = entry[3]) != null ? _c : "",
      host: (_d = entry[4]) != null ? _d : "",
      port: (_e = entry[5]) != null ? _e : ""
    };
  }

  // ../../workspace/dwf-libs-study/package/esm/php/network/inet_ntop.js
  function inet_ntop(a) {
    let i = 0;
    let m = "";
    const c = [];
    const address = String(a);
    if (address.length === 4) {
      return [address.charCodeAt(0), address.charCodeAt(1), address.charCodeAt(2), address.charCodeAt(3)].join(".");
    } else if (address.length === 16) {
      for (i = 0; i < 16; i++) {
        c.push(((address.charCodeAt(i++) << 8) + address.charCodeAt(i)).toString(16));
      }
      return c.join(":").replace(/((^|:)0(?=:|$))+:?/g, function(t) {
        m = t.length > m.length ? t : m;
        return t;
      }).replace(m || " ", "::");
    } else {
      return false;
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/network/inet_pton.js
  function inet_pton(a) {
    const f = String.fromCharCode;
    const ipv4Match = a.match(/^(?:\d{1,3}(?:\.|$)){4}/);
    if (ipv4Match) {
      const octets = ipv4Match[0].split(".").slice(0, 4).map((part) => Number.parseInt(part, 10));
      const [a0, a1, a2, a3] = octets;
      if (a0 === void 0 || a1 === void 0 || a2 === void 0 || a3 === void 0 || octets.some((octet) => Number.isNaN(octet) || octet < 0 || octet > 255)) {
        return false;
      }
      const packed = f(a0, a1, a2, a3);
      return packed.length === 4 ? packed : false;
    }
    if (a.length > 39) {
      return false;
    }
    const segments = a.split("::");
    if (segments.length > 2) {
      return false;
    }
    const reHexDigits = /^[\da-f]{1,4}$/i;
    const packedSegments = [];
    for (const segment of segments) {
      if (segment.length === 0) {
        packedSegments.push("");
        continue;
      }
      const hextets = segment.split(":");
      let packed = "";
      for (const hextetSource of hextets) {
        const hextet = hextetSource;
        if (!reHexDigits.test(hextet)) {
          return false;
        }
        const parsedHextet = parseInt(hextet, 16);
        if (Number.isNaN(parsedHextet)) {
          return false;
        }
        packed += f(parsedHextet >> 8, parsedHextet & 255);
      }
      packedSegments.push(packed);
    }
    const bytesLength = packedSegments.reduce((total, part) => total + part.length, 0);
    if (bytesLength > 16) {
      return false;
    }
    if (segments.length === 1 && bytesLength !== 16) {
      return false;
    }
    return packedSegments.join("\0".repeat(16 - bytesLength));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/network/ip2long.js
  function ip2long(argIP) {
    var _a;
    const pattern = new RegExp([
      "^([1-9]\\d*|0[0-7]*|0x[\\da-f]+)",
      "(?:\\.([1-9]\\d*|0[0-7]*|0x[\\da-f]+))?",
      "(?:\\.([1-9]\\d*|0[0-7]*|0x[\\da-f]+))?",
      "(?:\\.([1-9]\\d*|0[0-7]*|0x[\\da-f]+))?$"
    ].join(""), "i");
    const matchedParts = argIP.match(pattern);
    if (!matchedParts) {
      return false;
    }
    let partCount = 0;
    const values = [0, 0, 0, 0];
    for (let i = 0; i < 4; i += 1) {
      const part = (_a = matchedParts[i + 1]) != null ? _a : "";
      partCount += part.length > 0 ? 1 : 0;
      values[i] = Number.parseInt(part) || 0;
    }
    const overflow = [
      values[0],
      values[1],
      values[2],
      values[3],
      256,
      256,
      256,
      256
    ];
    if (partCount === 1) {
      overflow[4] *= Math.pow(256, 3);
    } else if (partCount === 2) {
      overflow[5] *= Math.pow(256, 2);
    } else if (partCount === 3) {
      overflow[6] *= 256;
    }
    if (overflow[0] >= overflow[4] || overflow[1] >= overflow[5] || overflow[2] >= overflow[6] || overflow[3] >= overflow[7]) {
      return false;
    }
    return values[0] * (partCount === 1 ? 1 : 16777216) + values[1] * (partCount <= 2 ? 1 : 65536) + values[2] * (partCount <= 3 ? 1 : 256) + values[3];
  }

  // ../../workspace/dwf-libs-study/package/esm/php/network/long2ip.js
  function long2ip(ip) {
    if (!isFinite(ip)) {
      return false;
    }
    return [ip >>> 24 & 255, ip >>> 16 & 255, ip >>> 8 & 255, ip & 255].join(".");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/network/setrawcookie.js
  function setrawcookie(name2, value, expires, path, domain, secure) {
    if (typeof window === "undefined") {
      return true;
    }
    let normalizedExpires = expires;
    if (typeof normalizedExpires === "string" && /^\d+$/.test(normalizedExpires)) {
      normalizedExpires = parseInt(normalizedExpires, 10);
    }
    if (normalizedExpires instanceof Date) {
      normalizedExpires = normalizedExpires.toUTCString();
    } else if (typeof normalizedExpires === "number") {
      normalizedExpires = new Date(normalizedExpires * 1e3).toUTCString();
    }
    const parts = [name2 + "=" + value];
    if (normalizedExpires) {
      parts.push("expires=" + normalizedExpires);
    }
    if (path) {
      parts.push("path=" + path);
    }
    if (domain) {
      parts.push("domain=" + domain);
    }
    if (secure) {
      parts.push("secure");
    }
    window.document.cookie = parts.join(";");
    return true;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/network/setcookie.js
  function setcookie(name2, value, expires, path, domain, secure) {
    return setrawcookie(name2, encodeURIComponent(value), expires, path, domain, secure);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/pcre/preg_match.js
  function preg_match(regex, str) {
    return new RegExp(regex).test(str);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/pcre/preg_quote.js
  function preg_quote(str, delimiter) {
    return (str + "").replace(new RegExp("[.\\\\+*?\\[\\^\\]$(){}=!<>|:\\" + (delimiter || "") + "-]", "g"), "\\$&");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/pcre/preg_replace.js
  function preg_replace(pattern, replacement, string) {
    const delimiter = pattern.charAt(0);
    const lastDelimiterIndex = pattern.lastIndexOf(delimiter);
    let _flag = pattern.substr(lastDelimiterIndex + 1);
    _flag = _flag !== "" ? _flag : "g";
    const _pattern = pattern.substr(1, lastDelimiterIndex - 1);
    const regex = new RegExp(_pattern, _flag);
    const result = string.replace(regex, replacement);
    return result;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/pcre/sql_regcase.js
  var isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
  var defaultUpper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var defaultLower = "abcdefghijklmnopqrstuvwxyz";
  function sql_regcase(str) {
    let upper = "";
    let lower = "";
    let pos2 = -1;
    let retStr = "";
    setlocale("LC_ALL", 0);
    const lcCtypeValue = getPhpLocaleGroup("LC_CTYPE", "LC_CTYPE");
    if (lcCtypeValue && isRecord(lcCtypeValue)) {
      const upperValue = lcCtypeValue.upper;
      const lowerValue = lcCtypeValue.lower;
      upper = typeof upperValue === "string" ? upperValue : defaultUpper;
      lower = typeof lowerValue === "string" ? lowerValue : defaultLower;
    } else {
      upper = defaultUpper;
      lower = defaultLower;
    }
    if (!upper || !lower) {
      return str;
    }
    for (let i = 0; i < str.length; i++) {
      if ((pos2 = upper.indexOf(str.charAt(i))) !== -1 || (pos2 = lower.indexOf(str.charAt(i))) !== -1) {
        retStr += "[" + upper.charAt(pos2) + lower.charAt(pos2) + "]";
      } else {
        retStr += str.charAt(i);
      }
    }
    return retStr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/addcslashes.js
  function addcslashes(str, charlist) {
    let target = "";
    const chrs = [];
    let i = 0;
    let j = 0;
    let c = "";
    let next2 = "";
    let rangeBegin = "";
    let rangeEnd = "";
    let chr2 = "";
    let begin = 0;
    let end2 = 0;
    let octalLength = 0;
    let postOctalPos = 0;
    let cca = 0;
    let escHexGrp = null;
    let encoded = "";
    const percentHex = /%([\dA-Fa-f]+)/g;
    const _pad = function(n, c2) {
      const nString = String(n);
      if (nString.length < c2) {
        return new Array(c2 - nString.length + 1).join("0") + nString;
      }
      return nString;
    };
    for (i = 0; i < charlist.length; i++) {
      c = charlist.charAt(i);
      next2 = charlist.charAt(i + 1);
      if (c === "\\" && next2 && /\d/.test(next2)) {
        const rangeBeginMatch = charlist.slice(i + 1).match(/^\d+/);
        if (!(rangeBeginMatch == null ? void 0 : rangeBeginMatch[0])) {
          continue;
        }
        rangeBegin = rangeBeginMatch[0];
        octalLength = rangeBegin.length;
        postOctalPos = i + octalLength + 1;
        if (charlist.charAt(postOctalPos) + charlist.charAt(postOctalPos + 1) === "..") {
          begin = rangeBegin.charCodeAt(0);
          if (/\\\d/.test(charlist.charAt(postOctalPos + 2) + charlist.charAt(postOctalPos + 3))) {
            const rangeEndMatch = charlist.slice(postOctalPos + 3).match(/^\d+/);
            if (!(rangeEndMatch == null ? void 0 : rangeEndMatch[0])) {
              throw new Error("Range with no end point");
            }
            rangeEnd = rangeEndMatch[0];
            i += 1;
          } else if (charlist.charAt(postOctalPos + 2)) {
            rangeEnd = charlist.charAt(postOctalPos + 2);
          } else {
            throw new Error("Range with no end point");
          }
          end2 = rangeEnd.charCodeAt(0);
          if (end2 > begin) {
            for (j = begin; j <= end2; j++) {
              chrs.push(String.fromCharCode(j));
            }
          } else {
            chrs.push(".", rangeBegin, rangeEnd);
          }
          i += rangeEnd.length + 2;
        } else {
          chr2 = String.fromCharCode(parseInt(rangeBegin, 8));
          chrs.push(chr2);
        }
        i += octalLength;
      } else if (next2 + charlist.charAt(i + 2) === "..") {
        rangeBegin = c;
        begin = rangeBegin.charCodeAt(0);
        if (/\\\d/.test(charlist.charAt(i + 3) + charlist.charAt(i + 4))) {
          const rangeEndMatch = charlist.slice(i + 4).match(/^\d+/);
          if (!(rangeEndMatch == null ? void 0 : rangeEndMatch[0])) {
            throw new Error("Range with no end point");
          }
          rangeEnd = rangeEndMatch[0];
          i += 1;
        } else if (charlist.charAt(i + 3)) {
          rangeEnd = charlist.charAt(i + 3);
        } else {
          throw new Error("Range with no end point");
        }
        end2 = rangeEnd.charCodeAt(0);
        if (end2 > begin) {
          for (j = begin; j <= end2; j++) {
            chrs.push(String.fromCharCode(j));
          }
        } else {
          chrs.push(".", rangeBegin, rangeEnd);
        }
        i += rangeEnd.length + 2;
      } else {
        chrs.push(c);
      }
    }
    for (i = 0; i < str.length; i++) {
      c = str.charAt(i);
      if (chrs.includes(c)) {
        target += "\\";
        cca = c.charCodeAt(0);
        if (cca < 32 || cca > 126) {
          switch (c) {
            case "\n":
              target += "n";
              break;
            case "	":
              target += "t";
              break;
            case "\r":
              target += "r";
              break;
            case "\x07":
              target += "a";
              break;
            case "\v":
              target += "v";
              break;
            case "\b":
              target += "b";
              break;
            case "\f":
              target += "f";
              break;
            default:
              encoded = encodeURIComponent(c);
              percentHex.lastIndex = 0;
              if ((escHexGrp = percentHex.exec(encoded)) !== null) {
                const hexGroup = escHexGrp[1];
                if (hexGroup) {
                  target += _pad(parseInt(hexGroup, 16).toString(8), 3);
                }
              }
              while ((escHexGrp = percentHex.exec(encoded)) !== null) {
                const hexGroup = escHexGrp[1];
                if (hexGroup) {
                  target += "\\" + _pad(parseInt(hexGroup, 16).toString(8), 3);
                }
              }
              break;
          }
        } else {
          target += c;
        }
      } else {
        target += c;
      }
    }
    return target;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/addslashes.js
  function addslashes(str) {
    return (str + "").replace(/[\\"']/g, "\\$&").replace(/\u0000/g, "\\0");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/bin2hex.js
  function bin2hex(s) {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(s);
    let hex = "";
    for (const byte of bytes) {
      hex += byte.toString(16).padStart(2, "0");
    }
    return hex;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/rtrim.js
  function rtrim(str, charlist) {
    if (typeof str === "undefined") {
      throw new Error("rtrim() expects at least 1 argument, 0 given");
    }
    charlist = !charlist ? " \\s\xA0" : (charlist + "").replace(/([[\]().?/*{}+$^:])/g, "\\$1");
    const re = new RegExp("[" + charlist + "]+$", "g");
    return (str + "").replace(re, "");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/chop.js
  function chop(str, charlist) {
    return rtrim(str, charlist);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/chr.js
  function chr(codePt) {
    if (codePt > 65535) {
      codePt -= 65536;
      return String.fromCharCode(55296 + (codePt >> 10), 56320 + (codePt & 1023));
    }
    return String.fromCharCode(codePt);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/chunk_split.js
  function chunk_split(body, chunklen, end2) {
    var _a;
    const parsedChunklen = Number.parseInt(String(chunklen != null ? chunklen : 76), 10) || 76;
    const splitEnd = end2 || "\r\n";
    if (parsedChunklen < 1) {
      return false;
    }
    const chunks = (_a = body.match(new RegExp(`.{0,${parsedChunklen}}`, "g"))) != null ? _a : [];
    return chunks.join(splitEnd);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/convert_cyr_string.js
  function convert_cyr_string(str, from, to) {
    var _a, _b;
    const _cyrWin1251 = [
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      46,
      154,
      174,
      190,
      46,
      159,
      189,
      46,
      46,
      179,
      191,
      180,
      157,
      46,
      46,
      156,
      183,
      46,
      46,
      182,
      166,
      173,
      46,
      46,
      158,
      163,
      152,
      164,
      155,
      46,
      46,
      46,
      167,
      225,
      226,
      247,
      231,
      228,
      229,
      246,
      250,
      233,
      234,
      235,
      236,
      237,
      238,
      239,
      240,
      242,
      243,
      244,
      245,
      230,
      232,
      227,
      254,
      251,
      253,
      255,
      249,
      248,
      252,
      224,
      241,
      193,
      194,
      215,
      199,
      196,
      197,
      214,
      218,
      201,
      202,
      203,
      204,
      205,
      206,
      207,
      208,
      210,
      211,
      212,
      213,
      198,
      200,
      195,
      222,
      219,
      221,
      223,
      217,
      216,
      220,
      192,
      209,
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      184,
      186,
      32,
      179,
      191,
      32,
      32,
      32,
      32,
      32,
      180,
      162,
      32,
      32,
      32,
      32,
      168,
      170,
      32,
      178,
      175,
      32,
      32,
      32,
      32,
      32,
      165,
      161,
      169,
      254,
      224,
      225,
      246,
      228,
      229,
      244,
      227,
      245,
      232,
      233,
      234,
      235,
      236,
      237,
      238,
      239,
      255,
      240,
      241,
      242,
      243,
      230,
      226,
      252,
      251,
      231,
      248,
      253,
      249,
      247,
      250,
      222,
      192,
      193,
      214,
      196,
      197,
      212,
      195,
      213,
      200,
      201,
      202,
      203,
      204,
      205,
      206,
      207,
      223,
      208,
      209,
      210,
      211,
      198,
      194,
      220,
      219,
      199,
      216,
      221,
      217,
      215,
      218
    ];
    const _cyrCp866 = [
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      225,
      226,
      247,
      231,
      228,
      229,
      246,
      250,
      233,
      234,
      235,
      236,
      237,
      238,
      239,
      240,
      242,
      243,
      244,
      245,
      230,
      232,
      227,
      254,
      251,
      253,
      255,
      249,
      248,
      252,
      224,
      241,
      193,
      194,
      215,
      199,
      196,
      197,
      214,
      218,
      201,
      202,
      203,
      204,
      205,
      206,
      207,
      208,
      35,
      35,
      35,
      124,
      124,
      124,
      124,
      43,
      43,
      124,
      124,
      43,
      43,
      43,
      43,
      43,
      43,
      45,
      45,
      124,
      45,
      43,
      124,
      124,
      43,
      43,
      45,
      45,
      124,
      45,
      43,
      45,
      45,
      45,
      45,
      43,
      43,
      43,
      43,
      43,
      43,
      43,
      43,
      35,
      35,
      124,
      124,
      35,
      210,
      211,
      212,
      213,
      198,
      200,
      195,
      222,
      219,
      221,
      223,
      217,
      216,
      220,
      192,
      209,
      179,
      163,
      180,
      164,
      183,
      167,
      190,
      174,
      32,
      149,
      158,
      32,
      152,
      159,
      148,
      154,
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      205,
      186,
      213,
      241,
      243,
      201,
      32,
      245,
      187,
      212,
      211,
      200,
      190,
      32,
      247,
      198,
      199,
      204,
      181,
      240,
      242,
      185,
      32,
      244,
      203,
      207,
      208,
      202,
      216,
      32,
      246,
      32,
      238,
      160,
      161,
      230,
      164,
      165,
      228,
      163,
      229,
      168,
      169,
      170,
      171,
      172,
      173,
      174,
      175,
      239,
      224,
      225,
      226,
      227,
      166,
      162,
      236,
      235,
      167,
      232,
      237,
      233,
      231,
      234,
      158,
      128,
      129,
      150,
      132,
      133,
      148,
      131,
      149,
      136,
      137,
      138,
      139,
      140,
      141,
      142,
      143,
      159,
      144,
      145,
      146,
      147,
      134,
      130,
      156,
      155,
      135,
      152,
      157,
      153,
      151,
      154
    ];
    const _cyrIso88595 = [
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      179,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      225,
      226,
      247,
      231,
      228,
      229,
      246,
      250,
      233,
      234,
      235,
      236,
      237,
      238,
      239,
      240,
      242,
      243,
      244,
      245,
      230,
      232,
      227,
      254,
      251,
      253,
      255,
      249,
      248,
      252,
      224,
      241,
      193,
      194,
      215,
      199,
      196,
      197,
      214,
      218,
      201,
      202,
      203,
      204,
      205,
      206,
      207,
      208,
      210,
      211,
      212,
      213,
      198,
      200,
      195,
      222,
      219,
      221,
      223,
      217,
      216,
      220,
      192,
      209,
      32,
      163,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      241,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      161,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      32,
      238,
      208,
      209,
      230,
      212,
      213,
      228,
      211,
      229,
      216,
      217,
      218,
      219,
      220,
      221,
      222,
      223,
      239,
      224,
      225,
      226,
      227,
      214,
      210,
      236,
      235,
      215,
      232,
      237,
      233,
      231,
      234,
      206,
      176,
      177,
      198,
      180,
      181,
      196,
      179,
      197,
      184,
      185,
      186,
      187,
      188,
      189,
      190,
      191,
      207,
      192,
      193,
      194,
      195,
      182,
      178,
      204,
      203,
      183,
      200,
      205,
      201,
      199,
      202
    ];
    const _cyrMac = [
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      225,
      226,
      247,
      231,
      228,
      229,
      246,
      250,
      233,
      234,
      235,
      236,
      237,
      238,
      239,
      240,
      242,
      243,
      244,
      245,
      230,
      232,
      227,
      254,
      251,
      253,
      255,
      249,
      248,
      252,
      224,
      241,
      160,
      161,
      162,
      163,
      164,
      165,
      166,
      167,
      168,
      169,
      170,
      171,
      172,
      173,
      174,
      175,
      176,
      177,
      178,
      179,
      180,
      181,
      182,
      183,
      184,
      185,
      186,
      187,
      188,
      189,
      190,
      191,
      128,
      129,
      130,
      131,
      132,
      133,
      134,
      135,
      136,
      137,
      138,
      139,
      140,
      141,
      142,
      143,
      144,
      145,
      146,
      147,
      148,
      149,
      150,
      151,
      152,
      153,
      154,
      155,
      156,
      179,
      163,
      209,
      193,
      194,
      215,
      199,
      196,
      197,
      214,
      218,
      201,
      202,
      203,
      204,
      205,
      206,
      207,
      208,
      210,
      211,
      212,
      213,
      198,
      200,
      195,
      222,
      219,
      221,
      223,
      217,
      216,
      220,
      192,
      255,
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      192,
      193,
      194,
      195,
      196,
      197,
      198,
      199,
      200,
      201,
      202,
      203,
      204,
      205,
      206,
      207,
      208,
      209,
      210,
      211,
      212,
      213,
      214,
      215,
      216,
      217,
      218,
      219,
      220,
      221,
      222,
      223,
      160,
      161,
      162,
      222,
      164,
      165,
      166,
      167,
      168,
      169,
      170,
      171,
      172,
      173,
      174,
      175,
      176,
      177,
      178,
      221,
      180,
      181,
      182,
      183,
      184,
      185,
      186,
      187,
      188,
      189,
      190,
      191,
      254,
      224,
      225,
      246,
      228,
      229,
      244,
      227,
      245,
      232,
      233,
      234,
      235,
      236,
      237,
      238,
      239,
      223,
      240,
      241,
      242,
      243,
      230,
      226,
      252,
      251,
      231,
      248,
      253,
      249,
      247,
      250,
      158,
      128,
      129,
      150,
      132,
      133,
      148,
      131,
      149,
      136,
      137,
      138,
      139,
      140,
      141,
      142,
      143,
      159,
      144,
      145,
      146,
      147,
      134,
      130,
      156,
      155,
      135,
      152,
      157,
      153,
      151,
      154
    ];
    let fromTable = null;
    let toTable = null;
    let tmp = "";
    let i = 0;
    let retStr = "";
    switch (from.toUpperCase()) {
      case "W":
        fromTable = _cyrWin1251;
        break;
      case "A":
      case "D":
        fromTable = _cyrCp866;
        break;
      case "I":
        fromTable = _cyrIso88595;
        break;
      case "M":
        fromTable = _cyrMac;
        break;
      case "K":
        break;
      default:
        throw new Error("Unknown source charset: " + from);
    }
    switch (to.toUpperCase()) {
      case "W":
        toTable = _cyrWin1251;
        break;
      case "A":
      case "D":
        toTable = _cyrCp866;
        break;
      case "I":
        toTable = _cyrIso88595;
        break;
      case "M":
        toTable = _cyrMac;
        break;
      case "K":
        break;
      default:
        throw new Error("Unknown destination charset: " + to);
    }
    if (!str) {
      return str;
    }
    for (i = 0; i < str.length; i++) {
      const sourceCode = str.charCodeAt(i);
      const sourceMapped = fromTable === null ? sourceCode : (_a = fromTable[sourceCode]) != null ? _a : sourceCode;
      tmp = String.fromCharCode(sourceMapped);
      const tmpCode = tmp.charCodeAt(0);
      const targetMapped = toTable === null ? tmpCode : (_b = toTable[tmpCode + 256]) != null ? _b : tmpCode;
      retStr += String.fromCharCode(targetMapped);
    }
    return retStr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_scalar.js
  function is_scalar(mixedVar2) {
    return isPhpScalar(mixedVar2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/convert_uuencode.js
  function convert_uuencode(str) {
    const chr2 = function(c2) {
      return String.fromCharCode(c2);
    };
    if (!str || str === "") {
      return chr2(0);
    } else if (!is_scalar(str)) {
      return false;
    }
    const source = String(str);
    let c = 0;
    let u = 0;
    let a = 0;
    let encoded = "";
    let tmp1 = "";
    let tmp2 = "";
    let bytes = [];
    const chunk = function() {
      bytes = source.substr(u, 45).split("").map((char) => char.charCodeAt(0));
      return bytes.length || 0;
    };
    while ((c = chunk()) !== 0) {
      u += 45;
      encoded += chr2(c + 32);
      for (const byte of bytes) {
        tmp1 = byte.toString(2);
        while (tmp1.length < 8) {
          tmp1 = "0" + tmp1;
        }
        tmp2 += tmp1;
      }
      while (tmp2.length % 6) {
        tmp2 = tmp2 + "0";
      }
      for (let i = 0; i <= tmp2.length / 6 - 1; i++) {
        tmp1 = tmp2.substr(a, 6);
        if (tmp1 === "000000") {
          encoded += chr2(96);
        } else {
          encoded += chr2(parseInt(tmp1, 2) + 32);
        }
        a += 6;
      }
      a = 0;
      tmp2 = "";
      encoded += "\n";
    }
    encoded += chr2(96) + "\n";
    return encoded;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/count_chars.js
  function count_chars(str, mode = 0) {
    const result = {};
    let i = 0;
    const groupedChars = ("" + str).split("").sort().join("").match(/(.)\1*/g) || [];
    if (mode === 3) {
      let presentChars = "";
      for (i = 0; i !== groupedChars.length; i += 1) {
        const grouped = groupedChars[i];
        if (grouped === void 0) {
          continue;
        }
        presentChars += grouped.slice(0, 1);
      }
      return presentChars;
    }
    if ((mode & 1) === 0) {
      for (i = 0; i !== 256; i++) {
        result[i] = 0;
      }
    }
    if (mode === 2 || mode === 4) {
      for (i = 0; i !== groupedChars.length; i += 1) {
        const grouped = groupedChars[i];
        if (grouped === void 0) {
          continue;
        }
        delete result[grouped.charCodeAt(0)];
      }
      if (mode === 4) {
        let absentChars = "";
        for (const key2 of Object.keys(result)) {
          absentChars += String.fromCharCode(Number(key2));
        }
        return absentChars;
      }
      for (const key2 of Object.keys(result)) {
        result[key2] = 0;
      }
    } else {
      for (i = 0; i !== groupedChars.length; i += 1) {
        const grouped = groupedChars[i];
        if (grouped === void 0) {
          continue;
        }
        result[grouped.charCodeAt(0)] = grouped.length;
      }
    }
    return result;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/xml/utf8_encode.js
  function utf8_encode(argString) {
    if (argString === null || typeof argString === "undefined") {
      return "";
    }
    const string = argString + "";
    let utftext = "";
    let start;
    let end2;
    let stringl = 0;
    start = end2 = 0;
    stringl = string.length;
    for (let n = 0; n < stringl; n++) {
      let c1 = string.charCodeAt(n);
      let enc = null;
      if (c1 < 128) {
        end2++;
      } else if (c1 > 127 && c1 < 2048) {
        enc = String.fromCharCode(c1 >> 6 | 192, c1 & 63 | 128);
      } else if ((c1 & 63488) !== 55296) {
        enc = String.fromCharCode(c1 >> 12 | 224, c1 >> 6 & 63 | 128, c1 & 63 | 128);
      } else {
        if ((c1 & 64512) !== 55296) {
          throw new RangeError("Unmatched trail surrogate at " + n);
        }
        const c2 = string.charCodeAt(++n);
        if ((c2 & 64512) !== 56320) {
          throw new RangeError("Unmatched lead surrogate at " + (n - 1));
        }
        c1 = ((c1 & 1023) << 10) + (c2 & 1023) + 65536;
        enc = String.fromCharCode(c1 >> 18 | 240, c1 >> 12 & 63 | 128, c1 >> 6 & 63 | 128, c1 & 63 | 128);
      }
      if (enc !== null) {
        if (end2 > start) {
          utftext += string.slice(start, end2);
        }
        utftext += enc;
        start = end2 = n + 1;
      }
    }
    if (end2 > start) {
      utftext += string.slice(start, stringl);
    }
    return utftext;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/crc32.js
  function crc32(str) {
    str = utf8_encode(str);
    const table = [
      "00000000",
      "77073096",
      "EE0E612C",
      "990951BA",
      "076DC419",
      "706AF48F",
      "E963A535",
      "9E6495A3",
      "0EDB8832",
      "79DCB8A4",
      "E0D5E91E",
      "97D2D988",
      "09B64C2B",
      "7EB17CBD",
      "E7B82D07",
      "90BF1D91",
      "1DB71064",
      "6AB020F2",
      "F3B97148",
      "84BE41DE",
      "1ADAD47D",
      "6DDDE4EB",
      "F4D4B551",
      "83D385C7",
      "136C9856",
      "646BA8C0",
      "FD62F97A",
      "8A65C9EC",
      "14015C4F",
      "63066CD9",
      "FA0F3D63",
      "8D080DF5",
      "3B6E20C8",
      "4C69105E",
      "D56041E4",
      "A2677172",
      "3C03E4D1",
      "4B04D447",
      "D20D85FD",
      "A50AB56B",
      "35B5A8FA",
      "42B2986C",
      "DBBBC9D6",
      "ACBCF940",
      "32D86CE3",
      "45DF5C75",
      "DCD60DCF",
      "ABD13D59",
      "26D930AC",
      "51DE003A",
      "C8D75180",
      "BFD06116",
      "21B4F4B5",
      "56B3C423",
      "CFBA9599",
      "B8BDA50F",
      "2802B89E",
      "5F058808",
      "C60CD9B2",
      "B10BE924",
      "2F6F7C87",
      "58684C11",
      "C1611DAB",
      "B6662D3D",
      "76DC4190",
      "01DB7106",
      "98D220BC",
      "EFD5102A",
      "71B18589",
      "06B6B51F",
      "9FBFE4A5",
      "E8B8D433",
      "7807C9A2",
      "0F00F934",
      "9609A88E",
      "E10E9818",
      "7F6A0DBB",
      "086D3D2D",
      "91646C97",
      "E6635C01",
      "6B6B51F4",
      "1C6C6162",
      "856530D8",
      "F262004E",
      "6C0695ED",
      "1B01A57B",
      "8208F4C1",
      "F50FC457",
      "65B0D9C6",
      "12B7E950",
      "8BBEB8EA",
      "FCB9887C",
      "62DD1DDF",
      "15DA2D49",
      "8CD37CF3",
      "FBD44C65",
      "4DB26158",
      "3AB551CE",
      "A3BC0074",
      "D4BB30E2",
      "4ADFA541",
      "3DD895D7",
      "A4D1C46D",
      "D3D6F4FB",
      "4369E96A",
      "346ED9FC",
      "AD678846",
      "DA60B8D0",
      "44042D73",
      "33031DE5",
      "AA0A4C5F",
      "DD0D7CC9",
      "5005713C",
      "270241AA",
      "BE0B1010",
      "C90C2086",
      "5768B525",
      "206F85B3",
      "B966D409",
      "CE61E49F",
      "5EDEF90E",
      "29D9C998",
      "B0D09822",
      "C7D7A8B4",
      "59B33D17",
      "2EB40D81",
      "B7BD5C3B",
      "C0BA6CAD",
      "EDB88320",
      "9ABFB3B6",
      "03B6E20C",
      "74B1D29A",
      "EAD54739",
      "9DD277AF",
      "04DB2615",
      "73DC1683",
      "E3630B12",
      "94643B84",
      "0D6D6A3E",
      "7A6A5AA8",
      "E40ECF0B",
      "9309FF9D",
      "0A00AE27",
      "7D079EB1",
      "F00F9344",
      "8708A3D2",
      "1E01F268",
      "6906C2FE",
      "F762575D",
      "806567CB",
      "196C3671",
      "6E6B06E7",
      "FED41B76",
      "89D32BE0",
      "10DA7A5A",
      "67DD4ACC",
      "F9B9DF6F",
      "8EBEEFF9",
      "17B7BE43",
      "60B08ED5",
      "D6D6A3E8",
      "A1D1937E",
      "38D8C2C4",
      "4FDFF252",
      "D1BB67F1",
      "A6BC5767",
      "3FB506DD",
      "48B2364B",
      "D80D2BDA",
      "AF0A1B4C",
      "36034AF6",
      "41047A60",
      "DF60EFC3",
      "A867DF55",
      "316E8EEF",
      "4669BE79",
      "CB61B38C",
      "BC66831A",
      "256FD2A0",
      "5268E236",
      "CC0C7795",
      "BB0B4703",
      "220216B9",
      "5505262F",
      "C5BA3BBE",
      "B2BD0B28",
      "2BB45A92",
      "5CB36A04",
      "C2D7FFA7",
      "B5D0CF31",
      "2CD99E8B",
      "5BDEAE1D",
      "9B64C2B0",
      "EC63F226",
      "756AA39C",
      "026D930A",
      "9C0906A9",
      "EB0E363F",
      "72076785",
      "05005713",
      "95BF4A82",
      "E2B87A14",
      "7BB12BAE",
      "0CB61B38",
      "92D28E9B",
      "E5D5BE0D",
      "7CDCEFB7",
      "0BDBDF21",
      "86D3D2D4",
      "F1D4E242",
      "68DDB3F8",
      "1FDA836E",
      "81BE16CD",
      "F6B9265B",
      "6FB077E1",
      "18B74777",
      "88085AE6",
      "FF0F6A70",
      "66063BCA",
      "11010B5C",
      "8F659EFF",
      "F862AE69",
      "616BFFD3",
      "166CCF45",
      "A00AE278",
      "D70DD2EE",
      "4E048354",
      "3903B3C2",
      "A7672661",
      "D06016F7",
      "4969474D",
      "3E6E77DB",
      "AED16A4A",
      "D9D65ADC",
      "40DF0B66",
      "37D83BF0",
      "A9BCAE53",
      "DEBB9EC5",
      "47B2CF7F",
      "30B5FFE9",
      "BDBDF21C",
      "CABAC28A",
      "53B39330",
      "24B4A3A6",
      "BAD03605",
      "CDD70693",
      "54DE5729",
      "23D967BF",
      "B3667A2E",
      "C4614AB8",
      "5D681B02",
      "2A6F2B94",
      "B40BBE37",
      "C30C8EA1",
      "5A05DF1B",
      "2D02EF8D"
    ].join(" ");
    let crc = 0;
    let x = 0;
    let y = 0;
    crc = crc ^ -1;
    for (let i = 0, iTop = str.length; i < iTop; i++) {
      y = (crc ^ str.charCodeAt(i)) & 255;
      x = Number.parseInt("0x" + table.substr(y * 9, 8), 16);
      crc = crc >>> 8 ^ x;
    }
    return crc ^ -1;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/echo.js
  function echo(...args) {
    return console.log(args.join(" "));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/explode.js
  function explode(...args) {
    let [delimiterRaw, stringRaw, limit] = args;
    let delimiter = delimiterRaw;
    const string = stringRaw;
    if (args.length < 2 || typeof delimiter === "undefined" || typeof string === "undefined") {
      return null;
    }
    if (delimiter === "" || delimiter === false || delimiter === null) {
      return false;
    }
    if (typeof delimiter === "function" || typeof delimiter === "object" || typeof string === "function" || typeof string === "object") {
      return {
        0: ""
      };
    }
    if (delimiter === true) {
      delimiter = "1";
    }
    const normalizedDelimiter = delimiter + "";
    const normalizedString = string + "";
    const s = normalizedString.split(normalizedDelimiter);
    if (typeof limit === "undefined") {
      return s;
    }
    if (limit === 0) {
      limit = 1;
    }
    if (limit > 0) {
      if (limit >= s.length) {
        return s;
      }
      return s.slice(0, limit - 1).concat([s.slice(limit - 1).join(normalizedDelimiter)]);
    }
    if (-limit >= s.length) {
      return [];
    }
    s.splice(s.length + limit);
    return s;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/get_html_translation_table.js
  function get_html_translation_table(table = "HTML_SPECIALCHARS", quoteStyle = "ENT_COMPAT") {
    var _a, _b;
    const entities = {};
    const hashMap = {};
    const constMappingTable = {};
    const constMappingQuoteStyle = {};
    let useTable = "";
    let useQuoteStyle = "";
    constMappingTable[0] = "HTML_SPECIALCHARS";
    constMappingTable[1] = "HTML_ENTITIES";
    constMappingQuoteStyle[0] = "ENT_NOQUOTES";
    constMappingQuoteStyle[2] = "ENT_COMPAT";
    constMappingQuoteStyle[3] = "ENT_QUOTES";
    useTable = !isNaN(Number(table)) ? (_a = constMappingTable[Number(table)]) != null ? _a : "HTML_SPECIALCHARS" : table ? String(table).toUpperCase() : "HTML_SPECIALCHARS";
    useQuoteStyle = !isNaN(Number(quoteStyle)) ? (_b = constMappingQuoteStyle[Number(quoteStyle)]) != null ? _b : "ENT_COMPAT" : quoteStyle ? String(quoteStyle).toUpperCase() : "ENT_COMPAT";
    if (useTable !== "HTML_SPECIALCHARS" && useTable !== "HTML_ENTITIES") {
      throw new Error("Table: " + useTable + " not supported");
    }
    entities["38"] = "&amp;";
    if (useTable === "HTML_ENTITIES") {
      entities["160"] = "&nbsp;";
      entities["161"] = "&iexcl;";
      entities["162"] = "&cent;";
      entities["163"] = "&pound;";
      entities["164"] = "&curren;";
      entities["165"] = "&yen;";
      entities["166"] = "&brvbar;";
      entities["167"] = "&sect;";
      entities["168"] = "&uml;";
      entities["169"] = "&copy;";
      entities["170"] = "&ordf;";
      entities["171"] = "&laquo;";
      entities["172"] = "&not;";
      entities["173"] = "&shy;";
      entities["174"] = "&reg;";
      entities["175"] = "&macr;";
      entities["176"] = "&deg;";
      entities["177"] = "&plusmn;";
      entities["178"] = "&sup2;";
      entities["179"] = "&sup3;";
      entities["180"] = "&acute;";
      entities["181"] = "&micro;";
      entities["182"] = "&para;";
      entities["183"] = "&middot;";
      entities["184"] = "&cedil;";
      entities["185"] = "&sup1;";
      entities["186"] = "&ordm;";
      entities["187"] = "&raquo;";
      entities["188"] = "&frac14;";
      entities["189"] = "&frac12;";
      entities["190"] = "&frac34;";
      entities["191"] = "&iquest;";
      entities["192"] = "&Agrave;";
      entities["193"] = "&Aacute;";
      entities["194"] = "&Acirc;";
      entities["195"] = "&Atilde;";
      entities["196"] = "&Auml;";
      entities["197"] = "&Aring;";
      entities["198"] = "&AElig;";
      entities["199"] = "&Ccedil;";
      entities["200"] = "&Egrave;";
      entities["201"] = "&Eacute;";
      entities["202"] = "&Ecirc;";
      entities["203"] = "&Euml;";
      entities["204"] = "&Igrave;";
      entities["205"] = "&Iacute;";
      entities["206"] = "&Icirc;";
      entities["207"] = "&Iuml;";
      entities["208"] = "&ETH;";
      entities["209"] = "&Ntilde;";
      entities["210"] = "&Ograve;";
      entities["211"] = "&Oacute;";
      entities["212"] = "&Ocirc;";
      entities["213"] = "&Otilde;";
      entities["214"] = "&Ouml;";
      entities["215"] = "&times;";
      entities["216"] = "&Oslash;";
      entities["217"] = "&Ugrave;";
      entities["218"] = "&Uacute;";
      entities["219"] = "&Ucirc;";
      entities["220"] = "&Uuml;";
      entities["221"] = "&Yacute;";
      entities["222"] = "&THORN;";
      entities["223"] = "&szlig;";
      entities["224"] = "&agrave;";
      entities["225"] = "&aacute;";
      entities["226"] = "&acirc;";
      entities["227"] = "&atilde;";
      entities["228"] = "&auml;";
      entities["229"] = "&aring;";
      entities["230"] = "&aelig;";
      entities["231"] = "&ccedil;";
      entities["232"] = "&egrave;";
      entities["233"] = "&eacute;";
      entities["234"] = "&ecirc;";
      entities["235"] = "&euml;";
      entities["236"] = "&igrave;";
      entities["237"] = "&iacute;";
      entities["238"] = "&icirc;";
      entities["239"] = "&iuml;";
      entities["240"] = "&eth;";
      entities["241"] = "&ntilde;";
      entities["242"] = "&ograve;";
      entities["243"] = "&oacute;";
      entities["244"] = "&ocirc;";
      entities["245"] = "&otilde;";
      entities["246"] = "&ouml;";
      entities["247"] = "&divide;";
      entities["248"] = "&oslash;";
      entities["249"] = "&ugrave;";
      entities["250"] = "&uacute;";
      entities["251"] = "&ucirc;";
      entities["252"] = "&uuml;";
      entities["253"] = "&yacute;";
      entities["254"] = "&thorn;";
      entities["255"] = "&yuml;";
    }
    if (useQuoteStyle !== "ENT_NOQUOTES") {
      entities["34"] = "&quot;";
    }
    if (useQuoteStyle === "ENT_QUOTES") {
      entities["39"] = "&#39;";
    }
    entities["60"] = "&lt;";
    entities["62"] = "&gt;";
    for (const [decimal, entity] of Object.entries(entities)) {
      hashMap[String.fromCharCode(Number(decimal))] = entity != null ? entity : "";
    }
    return hashMap;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/hex2bin.js
  function hex2bin(s) {
    const ret = [];
    const input = String(s);
    for (let i = 0; i < input.length; i += 2) {
      const c = Number.parseInt(input.substring(i, i + 1), 16);
      const k = Number.parseInt(input.substring(i + 1, i + 2), 16);
      if (Number.isNaN(c) || Number.isNaN(k)) {
        return false;
      }
      ret.push(c << 4 | k);
    }
    return String.fromCharCode.apply(String, ret);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/html_entity_decode.js
  function html_entity_decode(string, quoteStyle) {
    let tmpStr = string.toString();
    const hashMapUnknown = get_html_translation_table("HTML_ENTITIES", quoteStyle);
    if (hashMapUnknown === false || !hashMapUnknown || typeof hashMapUnknown !== "object") {
      return false;
    }
    const normalizedHashMap = {};
    const hashMapObject = toPhpArrayObject(hashMapUnknown);
    for (const [symbol, entity] of Object.entries(hashMapObject)) {
      if (typeof entity === "string") {
        normalizedHashMap[symbol] = entity;
      }
    }
    delete normalizedHashMap["&"];
    normalizedHashMap["&"] = "&amp;";
    for (const [symbol, entity] of Object.entries(normalizedHashMap)) {
      tmpStr = tmpStr.replaceAll(entity, symbol);
    }
    tmpStr = tmpStr.replaceAll("&#039;", "'");
    return tmpStr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/htmlentities.js
  function htmlentities(string, quoteStyle, charset, doubleEncode) {
    const hashMap = get_html_translation_table("HTML_ENTITIES", quoteStyle);
    const source = string === null ? "" : string + "";
    if (quoteStyle && quoteStyle === "ENT_QUOTES") {
      hashMap["'"] = "&#039;";
    }
    const shouldDoubleEncode = doubleEncode === null || !!doubleEncode;
    const regex = new RegExp("&(?:#\\d+|#x[\\da-f]+|[a-zA-Z][\\da-z]*);|[" + Object.keys(hashMap).join("").replace(/([()[\]{}\-.*+?^$|/\\])/g, "\\$1") + "]", "g");
    return source.replace(regex, function(ent) {
      var _a;
      if (ent.length > 1) {
        return shouldDoubleEncode ? hashMap["&"] + ent.substring(1) : ent;
      }
      return (_a = hashMap[ent]) != null ? _a : ent;
    });
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/htmlspecialchars.js
  function htmlspecialchars(string, quoteStyle, charset, doubleEncode) {
    let optTemp = 0;
    let noquotes = false;
    let quoteStyleValue = quoteStyle;
    if (typeof quoteStyleValue === "undefined" || quoteStyleValue === null) {
      quoteStyleValue = 2;
    }
    let encoded = string || "";
    encoded = encoded.toString();
    if (doubleEncode !== false) {
      encoded = encoded.replace(/&/g, "&amp;");
    }
    encoded = encoded.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const OPTS = {
      ENT_NOQUOTES: 0,
      ENT_HTML_QUOTE_SINGLE: 1,
      ENT_HTML_QUOTE_DOUBLE: 2,
      ENT_COMPAT: 2,
      ENT_QUOTES: 3,
      ENT_IGNORE: 4
    };
    const isOptKey = (value) => Object.hasOwn(OPTS, value);
    if (quoteStyleValue === 0) {
      noquotes = true;
    }
    if (typeof quoteStyleValue !== "number") {
      const quoteStyleFlags = (Array.isArray(quoteStyleValue) ? quoteStyleValue : [quoteStyleValue]).map((flag) => String(flag));
      for (const flag of quoteStyleFlags) {
        if (flag === "ENT_NOQUOTES") {
          noquotes = true;
        } else if (isOptKey(flag) && OPTS[flag]) {
          optTemp |= OPTS[flag];
        }
      }
      quoteStyleValue = optTemp;
    }
    const resolvedQuoteStyle = typeof quoteStyleValue === "number" ? quoteStyleValue : optTemp;
    if (resolvedQuoteStyle & OPTS.ENT_HTML_QUOTE_SINGLE) {
      encoded = encoded.replace(/'/g, "&#039;");
    }
    if (!noquotes) {
      encoded = encoded.replace(/"/g, "&quot;");
    }
    return encoded;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/htmlspecialchars_decode.js
  function htmlspecialchars_decode(string, quoteStyle) {
    let optTemp = 0;
    let noquotes = false;
    let quoteStyleValue = quoteStyle;
    if (typeof quoteStyleValue === "undefined") {
      quoteStyleValue = 2;
    }
    let decoded = string.toString().replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    const OPTS = {
      ENT_NOQUOTES: 0,
      ENT_HTML_QUOTE_SINGLE: 1,
      ENT_HTML_QUOTE_DOUBLE: 2,
      ENT_COMPAT: 2,
      ENT_QUOTES: 3,
      ENT_IGNORE: 4
    };
    const isOptKey = (value) => Object.hasOwn(OPTS, value);
    if (quoteStyleValue === 0) {
      noquotes = true;
    }
    if (typeof quoteStyleValue !== "number") {
      const quoteStyleFlags = (Array.isArray(quoteStyleValue) ? quoteStyleValue : [quoteStyleValue]).map((flag) => String(flag));
      for (const flag of quoteStyleFlags) {
        if (flag === "ENT_NOQUOTES") {
          noquotes = true;
        } else if (isOptKey(flag) && OPTS[flag]) {
          optTemp |= OPTS[flag];
        }
      }
      quoteStyleValue = optTemp;
    }
    const resolvedQuoteStyle = typeof quoteStyleValue === "number" ? quoteStyleValue : optTemp;
    if (resolvedQuoteStyle & OPTS.ENT_HTML_QUOTE_SINGLE) {
      decoded = decoded.replace(/&#0*39;/g, "'");
    }
    if (!noquotes) {
      decoded = decoded.replace(/&quot;/g, '"');
    }
    decoded = decoded.replace(/&amp;/g, "&");
    return decoded;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/implode.js
  function implode(...providedArgs) {
    let retVal = "";
    let tGlue = "";
    let actualGlue = "";
    let actualPieces;
    if (providedArgs.length === 1) {
      const [glueOrPieces] = providedArgs;
      actualPieces = glueOrPieces;
    } else {
      const [glueOrPieces, pieces] = providedArgs;
      actualGlue = String(glueOrPieces != null ? glueOrPieces : "");
      actualPieces = pieces;
    }
    if (typeof actualPieces === "object" && actualPieces !== null) {
      if (Array.isArray(actualPieces)) {
        return actualPieces.join(actualGlue);
      }
      for (const key2 in actualPieces) {
        retVal += tGlue + actualPieces[key2];
        tGlue = actualGlue;
      }
      return retVal;
    }
    return String(actualPieces);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/join.js
  function join(glue, pieces) {
    return implode(glue, pieces);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/lcfirst.js
  function lcfirst(str) {
    str += "";
    const f = str.charAt(0).toLowerCase();
    return f + str.substr(1);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/levenshtein.js
  function levenshtein(s1, s2, costIns, costRep, costDel) {
    costIns = costIns == null ? 1 : +costIns;
    costRep = costRep == null ? 1 : +costRep;
    costDel = costDel == null ? 1 : +costDel;
    if (s1 === s2) {
      return 0;
    }
    const l1 = s1.length;
    const l2 = s2.length;
    if (l1 === 0) {
      return l2 * costIns;
    }
    if (l2 === 0) {
      return l1 * costDel;
    }
    const chars1 = s1.split("");
    const chars2 = s2.split("");
    let p1 = new Array(l2 + 1);
    let p2 = new Array(l2 + 1);
    let i1;
    let i2;
    let c0;
    let c1;
    let c2;
    let tmp;
    const at = (arr, idx) => {
      var _a;
      return (_a = arr[idx]) != null ? _a : 0;
    };
    for (i2 = 0; i2 <= l2; i2++) {
      p1[i2] = i2 * costIns;
    }
    for (i1 = 0; i1 < l1; i1++) {
      p2[0] = at(p1, 0) + costDel;
      for (i2 = 0; i2 < l2; i2++) {
        c0 = at(p1, i2) + (chars1[i1] === chars2[i2] ? 0 : costRep);
        c1 = at(p1, i2 + 1) + costDel;
        if (c1 < c0) {
          c0 = c1;
        }
        c2 = at(p2, i2) + costIns;
        if (c2 < c0) {
          c0 = c2;
        }
        p2[i2 + 1] = c0;
      }
      tmp = p1;
      p1 = p2;
      p2 = tmp;
    }
    c0 = at(p1, l2);
    return c0;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/localeconv.js
  function localeconv() {
    const arr = {};
    setlocale("LC_ALL", 0);
    const numeric = getPhpLocaleGroup("LC_NUMERIC", "LC_NUMERIC");
    if (!numeric) {
      return arr;
    }
    Object.assign(arr, numeric);
    const monetary = getPhpLocaleGroup("LC_MONETARY", "LC_MONETARY");
    if (!monetary) {
      return arr;
    }
    Object.assign(arr, monetary);
    return arr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/ltrim.js
  function ltrim(str, charlist) {
    if (typeof str === "undefined") {
      throw new Error("ltrim() expects at least 1 argument, 0 given");
    }
    charlist = !charlist ? " \\s\xA0" : (charlist + "").replace(/([[\]().?/*{}+$^:])/g, "$1");
    const re = new RegExp("^[" + charlist + "]+", "g");
    return (str + "").replace(re, "");
  }

  // node-stub:crypto
  var crypto_default = {};

  // ../../workspace/dwf-libs-study/package/esm/php/strings/md5.js
  function md5(str) {
    let hash;
    try {
      const md5sum = crypto_default.createHash("md5");
      md5sum.update(str);
      hash = md5sum.digest("hex");
    } catch (_e) {
      hash = void 0;
    }
    if (hash !== void 0) {
      return hash;
    }
    let xl = 0;
    const _rotateLeft = function(lValue, iShiftBits) {
      return lValue << iShiftBits | lValue >>> 32 - iShiftBits;
    };
    const _addUnsigned = function(lX, lY) {
      const lX8 = lX & 2147483648;
      const lY8 = lY & 2147483648;
      const lX4 = lX & 1073741824;
      const lY4 = lY & 1073741824;
      const lResult = (lX & 1073741823) + (lY & 1073741823);
      if (lX4 & lY4) {
        return lResult ^ 2147483648 ^ lX8 ^ lY8;
      }
      if (lX4 | lY4) {
        if (lResult & 1073741824) {
          return lResult ^ 3221225472 ^ lX8 ^ lY8;
        } else {
          return lResult ^ 1073741824 ^ lX8 ^ lY8;
        }
      } else {
        return lResult ^ lX8 ^ lY8;
      }
    };
    const _F = function(x2, y, z) {
      return x2 & y | ~x2 & z;
    };
    const _G = function(x2, y, z) {
      return x2 & z | y & ~z;
    };
    const _H = function(x2, y, z) {
      return x2 ^ y ^ z;
    };
    const _I = function(x2, y, z) {
      return y ^ (x2 | ~z);
    };
    const _FF = function(a2, b2, c2, d2, x2, s, ac) {
      a2 = _addUnsigned(a2, _addUnsigned(_addUnsigned(_F(b2, c2, d2), x2), ac));
      return _addUnsigned(_rotateLeft(a2, s), b2);
    };
    const _GG = function(a2, b2, c2, d2, x2, s, ac) {
      a2 = _addUnsigned(a2, _addUnsigned(_addUnsigned(_G(b2, c2, d2), x2), ac));
      return _addUnsigned(_rotateLeft(a2, s), b2);
    };
    const _HH = function(a2, b2, c2, d2, x2, s, ac) {
      a2 = _addUnsigned(a2, _addUnsigned(_addUnsigned(_H(b2, c2, d2), x2), ac));
      return _addUnsigned(_rotateLeft(a2, s), b2);
    };
    const _II = function(a2, b2, c2, d2, x2, s, ac) {
      a2 = _addUnsigned(a2, _addUnsigned(_addUnsigned(_I(b2, c2, d2), x2), ac));
      return _addUnsigned(_rotateLeft(a2, s), b2);
    };
    const _convertToWordArray = function(value) {
      var _a, _b;
      let lWordCount = 0;
      const lMessageLength = value.length;
      const lNumberOfWordsTemp1 = lMessageLength + 8;
      const lNumberOfWordsTemp2 = (lNumberOfWordsTemp1 - lNumberOfWordsTemp1 % 64) / 64;
      const lNumberOfWords = (lNumberOfWordsTemp2 + 1) * 16;
      const lWordArray = new Array(lNumberOfWords).fill(0);
      let lBytePosition = 0;
      let lByteCount = 0;
      while (lByteCount < lMessageLength) {
        lWordCount = (lByteCount - lByteCount % 4) / 4;
        lBytePosition = lByteCount % 4 * 8;
        lWordArray[lWordCount] = ((_a = lWordArray[lWordCount]) != null ? _a : 0) | value.charCodeAt(lByteCount) << lBytePosition;
        lByteCount++;
      }
      lWordCount = (lByteCount - lByteCount % 4) / 4;
      lBytePosition = lByteCount % 4 * 8;
      lWordArray[lWordCount] = ((_b = lWordArray[lWordCount]) != null ? _b : 0) | 128 << lBytePosition;
      lWordArray[lNumberOfWords - 2] = lMessageLength << 3;
      lWordArray[lNumberOfWords - 1] = lMessageLength >>> 29;
      return lWordArray;
    };
    const _wordToHex = function(lValue) {
      let wordToHexValue = "";
      let wordToHexValueTemp = "";
      let lByte = 0;
      for (let lCount = 0; lCount <= 3; lCount++) {
        lByte = lValue >>> lCount * 8 & 255;
        wordToHexValueTemp = "0" + lByte.toString(16);
        wordToHexValue = wordToHexValue + wordToHexValueTemp.substr(wordToHexValueTemp.length - 2, 2);
      }
      return wordToHexValue;
    };
    let x = [];
    let k = 0;
    let AA = 0;
    let BB = 0;
    let CC = 0;
    let DD = 0;
    let a = 0;
    let b = 0;
    let c = 0;
    let d = 0;
    const S11 = 7;
    const S12 = 12;
    const S13 = 17;
    const S14 = 22;
    const S21 = 5;
    const S22 = 9;
    const S23 = 14;
    const S24 = 20;
    const S31 = 4;
    const S32 = 11;
    const S33 = 16;
    const S34 = 23;
    const S41 = 6;
    const S42 = 10;
    const S43 = 15;
    const S44 = 21;
    str = utf8_encode(str);
    x = _convertToWordArray(str);
    const _X = function(index) {
      var _a;
      return (_a = x[index]) != null ? _a : 0;
    };
    a = 1732584193;
    b = 4023233417;
    c = 2562383102;
    d = 271733878;
    xl = x.length;
    for (k = 0; k < xl; k += 16) {
      AA = a;
      BB = b;
      CC = c;
      DD = d;
      a = _FF(a, b, c, d, _X(k + 0), S11, 3614090360);
      d = _FF(d, a, b, c, _X(k + 1), S12, 3905402710);
      c = _FF(c, d, a, b, _X(k + 2), S13, 606105819);
      b = _FF(b, c, d, a, _X(k + 3), S14, 3250441966);
      a = _FF(a, b, c, d, _X(k + 4), S11, 4118548399);
      d = _FF(d, a, b, c, _X(k + 5), S12, 1200080426);
      c = _FF(c, d, a, b, _X(k + 6), S13, 2821735955);
      b = _FF(b, c, d, a, _X(k + 7), S14, 4249261313);
      a = _FF(a, b, c, d, _X(k + 8), S11, 1770035416);
      d = _FF(d, a, b, c, _X(k + 9), S12, 2336552879);
      c = _FF(c, d, a, b, _X(k + 10), S13, 4294925233);
      b = _FF(b, c, d, a, _X(k + 11), S14, 2304563134);
      a = _FF(a, b, c, d, _X(k + 12), S11, 1804603682);
      d = _FF(d, a, b, c, _X(k + 13), S12, 4254626195);
      c = _FF(c, d, a, b, _X(k + 14), S13, 2792965006);
      b = _FF(b, c, d, a, _X(k + 15), S14, 1236535329);
      a = _GG(a, b, c, d, _X(k + 1), S21, 4129170786);
      d = _GG(d, a, b, c, _X(k + 6), S22, 3225465664);
      c = _GG(c, d, a, b, _X(k + 11), S23, 643717713);
      b = _GG(b, c, d, a, _X(k + 0), S24, 3921069994);
      a = _GG(a, b, c, d, _X(k + 5), S21, 3593408605);
      d = _GG(d, a, b, c, _X(k + 10), S22, 38016083);
      c = _GG(c, d, a, b, _X(k + 15), S23, 3634488961);
      b = _GG(b, c, d, a, _X(k + 4), S24, 3889429448);
      a = _GG(a, b, c, d, _X(k + 9), S21, 568446438);
      d = _GG(d, a, b, c, _X(k + 14), S22, 3275163606);
      c = _GG(c, d, a, b, _X(k + 3), S23, 4107603335);
      b = _GG(b, c, d, a, _X(k + 8), S24, 1163531501);
      a = _GG(a, b, c, d, _X(k + 13), S21, 2850285829);
      d = _GG(d, a, b, c, _X(k + 2), S22, 4243563512);
      c = _GG(c, d, a, b, _X(k + 7), S23, 1735328473);
      b = _GG(b, c, d, a, _X(k + 12), S24, 2368359562);
      a = _HH(a, b, c, d, _X(k + 5), S31, 4294588738);
      d = _HH(d, a, b, c, _X(k + 8), S32, 2272392833);
      c = _HH(c, d, a, b, _X(k + 11), S33, 1839030562);
      b = _HH(b, c, d, a, _X(k + 14), S34, 4259657740);
      a = _HH(a, b, c, d, _X(k + 1), S31, 2763975236);
      d = _HH(d, a, b, c, _X(k + 4), S32, 1272893353);
      c = _HH(c, d, a, b, _X(k + 7), S33, 4139469664);
      b = _HH(b, c, d, a, _X(k + 10), S34, 3200236656);
      a = _HH(a, b, c, d, _X(k + 13), S31, 681279174);
      d = _HH(d, a, b, c, _X(k + 0), S32, 3936430074);
      c = _HH(c, d, a, b, _X(k + 3), S33, 3572445317);
      b = _HH(b, c, d, a, _X(k + 6), S34, 76029189);
      a = _HH(a, b, c, d, _X(k + 9), S31, 3654602809);
      d = _HH(d, a, b, c, _X(k + 12), S32, 3873151461);
      c = _HH(c, d, a, b, _X(k + 15), S33, 530742520);
      b = _HH(b, c, d, a, _X(k + 2), S34, 3299628645);
      a = _II(a, b, c, d, _X(k + 0), S41, 4096336452);
      d = _II(d, a, b, c, _X(k + 7), S42, 1126891415);
      c = _II(c, d, a, b, _X(k + 14), S43, 2878612391);
      b = _II(b, c, d, a, _X(k + 5), S44, 4237533241);
      a = _II(a, b, c, d, _X(k + 12), S41, 1700485571);
      d = _II(d, a, b, c, _X(k + 3), S42, 2399980690);
      c = _II(c, d, a, b, _X(k + 10), S43, 4293915773);
      b = _II(b, c, d, a, _X(k + 1), S44, 2240044497);
      a = _II(a, b, c, d, _X(k + 8), S41, 1873313359);
      d = _II(d, a, b, c, _X(k + 15), S42, 4264355552);
      c = _II(c, d, a, b, _X(k + 6), S43, 2734768916);
      b = _II(b, c, d, a, _X(k + 13), S44, 1309151649);
      a = _II(a, b, c, d, _X(k + 4), S41, 4149444226);
      d = _II(d, a, b, c, _X(k + 11), S42, 3174756917);
      c = _II(c, d, a, b, _X(k + 2), S43, 718787259);
      b = _II(b, c, d, a, _X(k + 9), S44, 3951481745);
      a = _addUnsigned(a, AA);
      b = _addUnsigned(b, BB);
      c = _addUnsigned(c, CC);
      d = _addUnsigned(d, DD);
    }
    const temp = _wordToHex(a) + _wordToHex(b) + _wordToHex(c) + _wordToHex(d);
    return temp.toLowerCase();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/md5_file.js
  function md5_file(str_filename) {
    const buf = file_get_contents(str_filename);
    if (buf === false) {
      return false;
    }
    return md5(buf);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/metaphone.js
  function metaphone(word, maxPhonemes) {
    const type = typeof word;
    if (type === "undefined" || type === "object" && word !== null) {
      return null;
    }
    let normalizedWord = typeof word === "string" ? word : "";
    if (type === "number") {
      if (Number.isNaN(word)) {
        normalizedWord = "NAN";
      } else if (!Number.isFinite(word)) {
        normalizedWord = "INF";
      } else {
        normalizedWord = "";
      }
    }
    const maxPhonemeLimit = Math.floor(Number(maxPhonemes)) || 0;
    if (maxPhonemeLimit < 0) {
      return false;
    }
    const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const vowel = "AEIOU";
    const soft = "EIY";
    const leadingNonAlpha = new RegExp("^[^" + alpha + "]+");
    normalizedWord = normalizedWord.toUpperCase().replace(leadingNonAlpha, "");
    if (!normalizedWord) {
      return "";
    }
    const is = function(p, c) {
      return c !== "" && p.includes(c);
    };
    let i = 0;
    let cc = normalizedWord.charAt(0);
    let nc = normalizedWord.charAt(1);
    let nnc = "";
    let pc = "";
    const l = normalizedWord.length;
    let meta = "";
    const traditional = true;
    switch (cc) {
      case "A":
        meta += nc === "E" ? nc : cc;
        i += 1;
        break;
      case "G":
      case "K":
      case "P":
        if (nc === "N") {
          meta += nc;
          i += 2;
        }
        break;
      case "W":
        if (nc === "R") {
          meta += nc;
          i += 2;
        } else if (nc === "H" || is(vowel, nc)) {
          meta += "W";
          i += 2;
        }
        break;
      case "X":
        meta += "S";
        i += 1;
        break;
      case "E":
      case "I":
      case "O":
      case "U":
        meta += cc;
        i++;
        break;
    }
    for (; i < l && (maxPhonemeLimit === 0 || meta.length < maxPhonemeLimit); i += 1) {
      cc = normalizedWord.charAt(i);
      nc = normalizedWord.charAt(i + 1);
      pc = normalizedWord.charAt(i - 1);
      nnc = normalizedWord.charAt(i + 2);
      if (cc === pc && cc !== "C") {
        continue;
      }
      switch (cc) {
        case "B":
          if (pc !== "M") {
            meta += cc;
          }
          break;
        case "C":
          if (is(soft, nc)) {
            if (nc === "I" && nnc === "A") {
              meta += "X";
            } else if (pc !== "S") {
              meta += "S";
            }
          } else if (nc === "H") {
            meta += !traditional && (nnc === "R" || pc === "S") ? "K" : "X";
            i += 1;
          } else {
            meta += "K";
          }
          break;
        case "D":
          if (nc === "G" && is(soft, nnc)) {
            meta += "J";
            i += 1;
          } else {
            meta += "T";
          }
          break;
        case "G":
          if (nc === "H") {
            if (!(is("BDH", normalizedWord.charAt(i - 3)) || normalizedWord.charAt(i - 4) === "H")) {
              meta += "F";
              i += 1;
            }
          } else if (nc === "N") {
            if (is(alpha, nnc) && normalizedWord.substr(i + 1, 3) !== "NED") {
              meta += "K";
            }
          } else if (is(soft, nc) && pc !== "G") {
            meta += "J";
          } else {
            meta += "K";
          }
          break;
        case "H":
          if (is(vowel, nc) && !is("CGPST", pc)) {
            meta += cc;
          }
          break;
        case "K":
          if (pc !== "C") {
            meta += "K";
          }
          break;
        case "P":
          meta += nc === "H" ? "F" : cc;
          break;
        case "Q":
          meta += "K";
          break;
        case "S":
          if (nc === "I" && is("AO", nnc)) {
            meta += "X";
          } else if (nc === "H") {
            meta += "X";
            i += 1;
          } else if (!traditional && normalizedWord.substr(i + 1, 3) === "CHW") {
            meta += "X";
            i += 2;
          } else {
            meta += "S";
          }
          break;
        case "T":
          if (nc === "I" && is("AO", nnc)) {
            meta += "X";
          } else if (nc === "H") {
            meta += "0";
            i += 1;
          } else if (normalizedWord.substr(i + 1, 2) !== "CH") {
            meta += "T";
          }
          break;
        case "V":
          meta += "F";
          break;
        case "W":
        case "Y":
          if (is(vowel, nc)) {
            meta += cc;
          }
          break;
        case "X":
          meta += "KS";
          break;
        case "Z":
          meta += "S";
          break;
        case "F":
        case "J":
        case "L":
        case "M":
        case "N":
        case "R":
          meta += cc;
          break;
      }
    }
    return meta;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/money_format.js
  var toStringField = (value) => typeof value === "string" ? value : "";
  var toNumberField = (value) => typeof value === "number" ? value : 0;
  var toNumberArray = (value) => Array.isArray(value) ? value.filter((item) => typeof item === "number") : [];
  var toMonetaryLocale = (value) => {
    return {
      mon_thousands_sep: toStringField(value.mon_thousands_sep),
      mon_grouping: toNumberArray(value.mon_grouping),
      mon_decimal_point: toStringField(value.mon_decimal_point),
      int_frac_digits: toNumberField(value.int_frac_digits),
      frac_digits: toNumberField(value.frac_digits),
      int_curr_symbol: toStringField(value.int_curr_symbol),
      currency_symbol: toStringField(value.currency_symbol),
      n_sign_posn: toNumberField(value.n_sign_posn),
      p_sign_posn: toNumberField(value.p_sign_posn),
      n_sep_by_space: toNumberField(value.n_sep_by_space),
      p_sep_by_space: toNumberField(value.p_sep_by_space),
      n_cs_precedes: toNumberField(value.n_cs_precedes),
      p_cs_precedes: toNumberField(value.p_cs_precedes),
      positive_sign: toStringField(value.positive_sign),
      negative_sign: toStringField(value.negative_sign)
    };
  };
  function money_format(format, number) {
    if (typeof number !== "number") {
      return null;
    }
    const numericValue = number;
    const regex = /%((=.|[+^(!-])*?)(\d*?)(#(\d+))?(\.(\d+))?([in%])/g;
    setlocale("LC_ALL", 0);
    const monetaryGroup = getPhpLocaleGroup("LC_MONETARY", "LC_MONETARY");
    if (!monetaryGroup) {
      return null;
    }
    const monetary = toMonetaryLocale(monetaryGroup);
    const doReplace = function(_n0, flags2 = "", _n2, width = "", _n4, left = "", _n6, right = "", conversion) {
      var _a, _b, _c, _d, _e, _f;
      let value = "";
      let repl = "";
      if (conversion === "%") {
        return "%";
      }
      const fillMatch = flags2 && /=./.test(flags2) ? flags2.match(/=(.)/) : null;
      const fill = (_a = fillMatch == null ? void 0 : fillMatch[1]) != null ? _a : " ";
      const showCurrSymbol = !flags2 || !flags2.includes("!");
      const widthNum = parseInt(width, 10) || 0;
      const neg = numericValue < 0;
      let numberString = String(numericValue);
      numberString = neg ? numberString.slice(1) : numberString;
      const decpos = numberString.indexOf(".");
      let integer = decpos !== -1 ? numberString.slice(0, decpos) : numberString;
      let fraction = decpos !== -1 ? numberString.slice(decpos + 1) : "";
      const _strSplice = function(integerStr, idx, thouSep) {
        const integerArr = integerStr.split("");
        integerArr.splice(idx, 0, thouSep);
        return integerArr.join("");
      };
      const intLen = integer.length;
      const leftNum = parseInt(left, 10) || 0;
      const filler = intLen < leftNum;
      const fillnum = filler ? leftNum - intLen : 0;
      if (filler) {
        integer = new Array(fillnum + 1).join(fill) + integer;
      }
      if (!flags2.includes("^")) {
        let thouSep = monetary.mon_thousands_sep;
        const monGrouping = monetary.mon_grouping;
        let i = 0;
        let idx = integer.length;
        if (((_b = monGrouping[0]) != null ? _b : 0) < integer.length) {
          for (; i < monGrouping.length; i++) {
            idx -= (_c = monGrouping[i]) != null ? _c : 0;
            if (idx <= 0) {
              break;
            }
            if (filler && idx < fillnum) {
              thouSep = fill;
            }
            integer = _strSplice(integer, idx, thouSep);
          }
        }
        if (((_d = monGrouping[i - 1]) != null ? _d : 0) > 0) {
          while (idx > ((_e = monGrouping[i - 1]) != null ? _e : 0)) {
            idx -= (_f = monGrouping[i - 1]) != null ? _f : 0;
            if (filler && idx < fillnum) {
              thouSep = fill;
            }
            integer = _strSplice(integer, idx, thouSep);
          }
        }
      }
      if (right === "0") {
        value = integer;
      } else {
        let decPt = monetary.mon_decimal_point;
        let rightNum = parseInt(right, 10);
        if (right === "") {
          rightNum = Number(conversion === "i" ? monetary.int_frac_digits : monetary.frac_digits);
        }
        rightNum = Number.isNaN(rightNum) ? 0 : rightNum;
        if (rightNum === 0) {
          fraction = "";
          decPt = "";
        } else if (rightNum < fraction.length) {
          const rounded = Math.round(parseFloat(fraction.slice(0, rightNum) + "." + fraction.substring(rightNum, rightNum + 1)));
          fraction = String(rounded);
          if (rightNum > fraction.length) {
            fraction = new Array(rightNum - fraction.length + 1).join("0") + fraction;
          }
        } else if (rightNum > fraction.length) {
          fraction += new Array(rightNum - fraction.length + 1).join("0");
        }
        value = integer + decPt + fraction;
      }
      let symbol = "";
      if (showCurrSymbol) {
        symbol = conversion === "i" ? monetary.int_curr_symbol : monetary.currency_symbol;
      }
      const signPosn = neg ? monetary.n_sign_posn : monetary.p_sign_posn;
      const sepBySpace = neg ? monetary.n_sep_by_space : monetary.p_sep_by_space;
      const csPrecedes = neg ? monetary.n_cs_precedes : monetary.p_cs_precedes;
      if (flags2.includes("(")) {
        repl = (csPrecedes ? symbol + (sepBySpace === 1 ? " " : "") : "") + value + (!csPrecedes ? (sepBySpace === 1 ? " " : "") + symbol : "");
        if (neg) {
          repl = "(" + repl + ")";
        } else {
          repl = " " + repl + " ";
        }
      } else {
        const posSign = monetary.positive_sign;
        const negSign = monetary.negative_sign;
        const sign = neg ? negSign : posSign;
        const otherSign = neg ? posSign : negSign;
        let signPadding = "";
        if (signPosn) {
          signPadding = new Array(otherSign.length - sign.length + 1).join(" ");
        }
        let valueAndCS = "";
        switch (signPosn) {
          // 0: parentheses surround value and curr. symbol;
          // 1: sign precedes them;
          // 2: sign follows them;
          // 3: sign immed. precedes curr. symbol; (but may be space between)
          // 4: sign immed. succeeds curr. symbol; (but may be space between)
          case 0:
            valueAndCS = csPrecedes ? symbol + (sepBySpace === 1 ? " " : "") + value : value + (sepBySpace === 1 ? " " : "") + symbol;
            repl = "(" + valueAndCS + ")";
            break;
          case 1:
            valueAndCS = csPrecedes ? symbol + (sepBySpace === 1 ? " " : "") + value : value + (sepBySpace === 1 ? " " : "") + symbol;
            repl = signPadding + sign + (sepBySpace === 2 ? " " : "") + valueAndCS;
            break;
          case 2:
            valueAndCS = csPrecedes ? symbol + (sepBySpace === 1 ? " " : "") + value : value + (sepBySpace === 1 ? " " : "") + symbol;
            repl = valueAndCS + (sepBySpace === 2 ? " " : "") + sign + signPadding;
            break;
          case 3:
            repl = csPrecedes ? signPadding + sign + (sepBySpace === 2 ? " " : "") + symbol + (sepBySpace === 1 ? " " : "") + value : value + (sepBySpace === 1 ? " " : "") + sign + signPadding + (sepBySpace === 2 ? " " : "") + symbol;
            break;
          case 4:
            repl = csPrecedes ? symbol + (sepBySpace === 2 ? " " : "") + signPadding + sign + (sepBySpace === 1 ? " " : "") + value : value + (sepBySpace === 1 ? " " : "") + symbol + (sepBySpace === 2 ? " " : "") + sign + signPadding;
            break;
        }
      }
      const paddingWidth = widthNum - repl.length;
      if (paddingWidth > 0) {
        const padding = new Array(paddingWidth + 1).join(" ");
        if (flags2.includes("-")) {
          repl += padding;
        } else {
          repl = padding + repl;
        }
      }
      return repl;
    };
    return format.replace(regex, doReplace);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/nl2br.js
  function nl2br(str, isXhtml) {
    if (typeof str === "undefined" || str === null) {
      return "";
    }
    const breakTag = isXhtml || typeof isXhtml === "undefined" ? "<br />" : "<br>";
    return (str + "").replace(/(\r\n|\n\r|\r|\n)/g, breakTag + "$1");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/nl_langinfo.js
  var defaultLocaleTime = {
    a: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    A: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    b: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    B: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ],
    p: ["AM", "PM"],
    c: "%a %d %b %Y %r %Z",
    x: "%m/%d/%Y",
    X: "%r",
    r: "%I:%M:%S %p"
  };
  var isStringArray3 = (value, key2) => {
    const candidate = value[key2];
    return Array.isArray(candidate) && candidate.every((item) => typeof item === "string");
  };
  var isLocaleTime = (value) => isStringArray3(value, "a") && isStringArray3(value, "A") && isStringArray3(value, "b") && isStringArray3(value, "B") && isStringArray3(value, "p") && typeof value.c === "string" && typeof value.x === "string" && typeof value.X === "string" && typeof value.r === "string";
  function nl_langinfo(item) {
    var _a, _b, _c, _d, _e, _f;
    setlocale("LC_ALL", 0);
    const toValue = (value) => typeof value === "string" || Array.isArray(value) ? value : false;
    const localeFor = (category) => {
      const localeGroup = getPhpLocaleGroup(category, category);
      return localeGroup || false;
    };
    const lcTimeCandidate = localeFor("LC_TIME");
    const lcTime = lcTimeCandidate && isLocaleTime(lcTimeCandidate) ? lcTimeCandidate : defaultLocaleTime;
    if (item.startsWith("ABDAY_")) {
      const index = Number.parseInt(item.replace(/^ABDAY_/, ""), 10) - 1;
      return (_a = lcTime.a[index]) != null ? _a : false;
    } else if (item.startsWith("DAY_")) {
      const index = Number.parseInt(item.replace(/^DAY_/, ""), 10) - 1;
      return (_b = lcTime.A[index]) != null ? _b : false;
    } else if (item.startsWith("ABMON_")) {
      const index = Number.parseInt(item.replace(/^ABMON_/, ""), 10) - 1;
      return (_c = lcTime.b[index]) != null ? _c : false;
    } else if (item.startsWith("MON_")) {
      const index = Number.parseInt(item.replace(/^MON_/, ""), 10) - 1;
      return (_d = lcTime.B[index]) != null ? _d : false;
    } else {
      switch (item) {
        // More LC_TIME
        case "AM_STR":
          return (_e = lcTime.p[0]) != null ? _e : false;
        case "PM_STR":
          return (_f = lcTime.p[1]) != null ? _f : false;
        case "D_T_FMT":
          return lcTime.c;
        case "D_FMT":
          return lcTime.x;
        case "T_FMT":
          return lcTime.X;
        case "T_FMT_AMPM":
          return lcTime.r;
        case "ERA":
        case "ERA_YEAR":
        case "ERA_D_T_FMT":
        case "ERA_D_FMT":
        case "ERA_T_FMT":
          return toValue(lcTime[item]);
      }
      const lcMonetary = localeFor("LC_MONETARY");
      if (!lcMonetary) {
        return false;
      }
      let normalizedItem = item;
      if (normalizedItem === "CRNCYSTR") {
        normalizedItem = "CURRENCY_SYMBOL";
      }
      switch (normalizedItem) {
        case "INT_CURR_SYMBOL":
        case "CURRENCY_SYMBOL":
        case "MON_DECIMAL_POINT":
        case "MON_THOUSANDS_SEP":
        case "POSITIVE_SIGN":
        case "NEGATIVE_SIGN":
        case "INT_FRAC_DIGITS":
        case "FRAC_DIGITS":
        case "P_CS_PRECEDES":
        case "P_SEP_BY_SPACE":
        case "N_CS_PRECEDES":
        case "N_SEP_BY_SPACE":
        case "P_SIGN_POSN":
        case "N_SIGN_POSN":
          return toValue(lcMonetary[normalizedItem.toLowerCase()]);
        case "MON_GROUPING":
          return toValue(lcMonetary[normalizedItem.toLowerCase()]);
      }
      const lcNumeric = localeFor("LC_NUMERIC");
      if (!lcNumeric) {
        return false;
      }
      switch (item) {
        case "RADIXCHAR":
        case "DECIMAL_POINT":
          return toValue(lcNumeric[item.toLowerCase()]);
        case "THOUSEP":
        case "THOUSANDS_SEP":
          return toValue(lcNumeric[item.toLowerCase()]);
        case "GROUPING":
          return toValue(lcNumeric[item.toLowerCase()]);
      }
      const lcMessages = localeFor("LC_MESSAGES");
      if (!lcMessages) {
        return false;
      }
      switch (item) {
        case "YESEXPR":
        case "NOEXPR":
        case "YESSTR":
        case "NOSTR":
          return toValue(lcMessages[item]);
      }
      const lcCtype = localeFor("LC_CTYPE");
      if (!lcCtype) {
        return false;
      }
      if (item === "CODESET") {
        return toValue(lcCtype[item]);
      }
      return false;
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/number_format.js
  function number_format(number, decimals, decPoint, thousandsSep) {
    var _a;
    const numStr = (number + "").replace(/[^0-9+\-Ee.]/g, "");
    const n = !isFinite(+numStr) ? 0 : +numStr;
    const prec = !isFinite(+(decimals || 0)) ? 0 : Math.abs(decimals || 0);
    const sep = typeof thousandsSep === "undefined" ? "," : thousandsSep;
    const dec = typeof decPoint === "undefined" ? "." : decPoint;
    let s;
    const toFixedFix = function(n2, prec2) {
      var _a2, _b;
      if (!("" + n2).includes("e")) {
        return +(Math.round(+(n2 + "e+" + prec2)) + "e-" + prec2);
      } else {
        const arr = ("" + n2).split("e");
        const mantissa = (_a2 = arr[0]) != null ? _a2 : "0";
        const exponent = Number((_b = arr[1]) != null ? _b : 0);
        let sig = "";
        if (exponent + prec2 > 0) {
          sig = "+";
        }
        return (+(Math.round(+(+mantissa + "e" + sig + (exponent + prec2))) + "e-" + prec2)).toFixed(prec2);
      }
    };
    s = (prec ? toFixedFix(n, prec).toString() : "" + Math.round(n)).split(".");
    const whole = (_a = s[0]) != null ? _a : "";
    if (whole.length > 3) {
      s[0] = whole.replace(/\B(?=(?:\d{3})+(?!\d))/g, sep);
    }
    if ((s[1] || "").length < prec) {
      s[1] = s[1] || "";
      s[1] += new Array(prec - s[1].length + 1).join("0");
    }
    return s.join(dec);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/ord.js
  function ord(string) {
    const str = string + "";
    const code = str.charCodeAt(0);
    if (code >= 55296 && code <= 56319) {
      const hi = code;
      if (str.length === 1) {
        return code;
      }
      const low = str.charCodeAt(1);
      return (hi - 55296) * 1024 + (low - 56320) + 65536;
    }
    if (code >= 56320 && code <= 57343) {
      return code;
    }
    return code;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/parse_str.js
  var DANGEROUS_PARSE_STR_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
  function isDangerousParseStrKey(key2) {
    return DANGEROUS_PARSE_STR_KEYS.has(key2);
  }
  function parse_str(str, array) {
    var _a, _b, _c, _d, _e;
    const strArr = String(str).replace(/^&/, "").replace(/&$/, "").split("&");
    const sal = strArr.length;
    let i = 0;
    let j = 0;
    let ct = 0;
    let lastObj = {};
    let obj2 = {};
    let chr2;
    let tmp = [];
    let key2 = "";
    let value = "";
    let postLeftBracketPos = 0;
    let keys = [];
    let keysLen = 0;
    const _fixStr = function(str2) {
      return decodeURIComponent(str2.replace(/\+/g, "%20"));
    };
    const target = array || getPhpGlobalScope();
    for (i = 0; i < sal; i++) {
      tmp = ((_a = strArr[i]) != null ? _a : "").split("=");
      key2 = _fixStr((_b = tmp[0]) != null ? _b : "");
      value = tmp.length < 2 ? "" : _fixStr((_c = tmp[1]) != null ? _c : "");
      while (key2.charAt(0) === " ") {
        key2 = key2.slice(1);
      }
      const nullByteIndex = key2.indexOf("\0");
      if (nullByteIndex > -1) {
        key2 = key2.slice(0, nullByteIndex);
      }
      if (key2 && key2.charAt(0) !== "[") {
        keys = [];
        postLeftBracketPos = 0;
        for (j = 0; j < key2.length; j++) {
          if (key2.charAt(j) === "[" && !postLeftBracketPos) {
            postLeftBracketPos = j + 1;
          } else if (key2.charAt(j) === "]") {
            if (postLeftBracketPos) {
              if (!keys.length) {
                keys.push(key2.slice(0, postLeftBracketPos - 1));
              }
              keys.push(key2.substr(postLeftBracketPos, j - postLeftBracketPos));
              postLeftBracketPos = 0;
              if (key2.charAt(j + 1) !== "[") {
                break;
              }
            }
          }
        }
        if (!keys.length) {
          keys = [key2];
        }
        let primaryKey = (_d = keys[0]) != null ? _d : "";
        for (j = 0; j < primaryKey.length; j++) {
          chr2 = primaryKey.charAt(j);
          if (chr2 === " " || chr2 === "." || chr2 === "[") {
            primaryKey = primaryKey.substring(0, j) + "_" + primaryKey.substring(j + 1);
          }
          if (chr2 === "[") {
            break;
          }
        }
        keys[0] = primaryKey;
        let hasDangerousKey = false;
        for (const rawKey of keys) {
          const normalizedKey = rawKey.replace(/^['"]/, "").replace(/['"]$/, "");
          if (isDangerousParseStrKey(normalizedKey)) {
            hasDangerousKey = true;
            break;
          }
        }
        if (hasDangerousKey) {
          continue;
        }
        obj2 = target;
        let skipAssignment = false;
        for (j = 0, keysLen = keys.length; j < keysLen; j++) {
          key2 = ((_e = keys[j]) != null ? _e : "").replace(/^['"]/, "").replace(/['"]$/, "");
          lastObj = obj2;
          if ((key2 === "" || key2 === " ") && j !== 0) {
            ct = -1;
            for (const objKey of Object.keys(obj2)) {
              if (+objKey > ct && /^\d+$/.test(objKey)) {
                ct = +objKey;
              }
            }
            key2 = String(ct + 1);
          }
          if (isDangerousParseStrKey(key2)) {
            skipAssignment = true;
            break;
          }
          const current2 = obj2[key2];
          if (!isPhpAssocObject(current2)) {
            obj2[key2] = {};
          }
          const next2 = obj2[key2];
          if (!isPhpAssocObject(next2)) {
            break;
          }
          obj2 = next2;
        }
        if (skipAssignment || isDangerousParseStrKey(key2)) {
          continue;
        }
        lastObj[key2] = value;
      }
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/sprintf.js
  function sprintf(format, ...args) {
    const regex = /%%|%(?:(\d+)\$)?((?:[-+#0 ]|'[\s\S])*)(\d+)?(?:\.(\d*))?([\s\S])/g;
    const callArgs = [format, ...args];
    let i = 1;
    const _pad = function(str, len, chr2, leftJustify) {
      if (!chr2) {
        chr2 = " ";
      }
      const padding = str.length >= len ? "" : new Array(1 + len - str.length >>> 0).join(chr2);
      return leftJustify ? str + padding : padding + str;
    };
    const justify = function(value, prefix, leftJustify, minWidth, padChar) {
      const diff = minWidth - value.length;
      if (diff > 0) {
        if (!leftJustify && padChar === "0") {
          value = [value.slice(0, prefix.length), _pad("", diff, "0", true), value.slice(prefix.length)].join("");
        } else {
          value = _pad(value, minWidth, padChar, leftJustify);
        }
      }
      return value;
    };
    const _formatBaseX = function(value, base, leftJustify, minWidth, precision, padChar) {
      const number = Number(value) >>> 0;
      const padded = _pad(number.toString(base), precision || 0, "0", false);
      return justify(padded, "", leftJustify, minWidth, padChar);
    };
    const _formatString = function(value, leftJustify, minWidth, precision, customPadChar) {
      if (precision !== null && precision !== void 0) {
        value = value.slice(0, precision);
      }
      return justify(value, "", leftJustify, minWidth, customPadChar);
    };
    const doFormat = function(substring, argIndex, modifiers, minWidthRaw, precisionRaw, specifier) {
      let number = 0;
      let prefix = "";
      let value;
      if (substring === "%%") {
        return "%";
      }
      let padChar = " ";
      let leftJustify = false;
      let positiveNumberPrefix = "";
      let j = 0;
      let l = 0;
      for (j = 0, l = modifiers.length; j < l; j++) {
        switch (modifiers.charAt(j)) {
          case " ":
          case "0":
            padChar = modifiers.charAt(j);
            break;
          case "+":
            positiveNumberPrefix = "+";
            break;
          case "-":
            leftJustify = true;
            break;
          case "'":
            if (j + 1 < l) {
              padChar = modifiers.charAt(j + 1);
              j++;
            }
            break;
        }
      }
      let minWidthNum = 0;
      if (!minWidthRaw) {
        minWidthNum = 0;
      } else {
        minWidthNum = +minWidthRaw;
      }
      if (!isFinite(minWidthNum)) {
        throw new Error("Width must be finite");
      }
      let precisionNum;
      if (!precisionRaw) {
        precisionNum = specifier === "d" ? 0 : "fFeE".includes(specifier) ? 6 : void 0;
      } else {
        precisionNum = +precisionRaw;
      }
      if (argIndex && +argIndex === 0) {
        throw new Error("Argument number must be greater than zero");
      }
      if (argIndex && +argIndex >= callArgs.length) {
        throw new Error("Too few arguments");
      }
      value = argIndex ? callArgs[+argIndex] : callArgs[i++];
      switch (specifier) {
        case "%":
          return "%";
        case "s":
          return _formatString(String(value), leftJustify, minWidthNum, precisionNum, padChar);
        case "c":
          return _formatString(String.fromCharCode(+String(value)), leftJustify, minWidthNum, precisionNum, padChar);
        case "b":
          return _formatBaseX(value, 2, leftJustify, minWidthNum, precisionNum, padChar);
        case "o":
          return _formatBaseX(value, 8, leftJustify, minWidthNum, precisionNum, padChar);
        case "x":
          return _formatBaseX(value, 16, leftJustify, minWidthNum, precisionNum, padChar);
        case "X":
          return _formatBaseX(value, 16, leftJustify, minWidthNum, precisionNum, padChar).toUpperCase();
        case "u":
          return _formatBaseX(value, 10, leftJustify, minWidthNum, precisionNum, padChar);
        case "i":
        case "d":
          number = +String(value) || 0;
          number = Math.round(number - number % 1);
          prefix = number < 0 ? "-" : positiveNumberPrefix;
          value = prefix + _pad(String(Math.abs(number)), precisionNum != null ? precisionNum : 0, "0", false);
          if (leftJustify && padChar === "0") {
            padChar = " ";
          }
          return justify(String(value), prefix, leftJustify, minWidthNum, padChar);
        case "e":
        case "E":
        case "f":
        // @todo: Should handle locales (as per setlocale)
        case "F":
        case "g":
        case "G": {
          number = +String(value);
          prefix = number < 0 ? "-" : positiveNumberPrefix;
          const methodIndex = "efg".indexOf(specifier.toLowerCase());
          const absNumber = Math.abs(number);
          let floatResult = "";
          if (methodIndex === 0) {
            floatResult = absNumber.toExponential(precisionNum);
          } else if (methodIndex === 1) {
            floatResult = absNumber.toFixed(precisionNum);
          } else {
            floatResult = absNumber.toPrecision(precisionNum);
          }
          const justified = justify(prefix + floatResult, prefix, leftJustify, minWidthNum, padChar);
          return "eEfFgG".indexOf(specifier) % 2 === 0 ? justified : justified.toUpperCase();
        }
        default:
          return "";
      }
    };
    try {
      return format.replace(regex, doFormat);
    } catch (_err) {
      return false;
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/printf.js
  function printf(format, ...args) {
    const ret = sprintf(format, ...args);
    if (ret === false) {
      return 0;
    }
    echo(ret);
    return ret.length;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/quoted_printable_decode.js
  function quoted_printable_decode(str) {
    const RFC2045Decode1 = /=\r\n/gm;
    const RFC2045Decode2IN = /=([0-9A-F]{2})/gim;
    const RFC2045Decode2OUT = function(_sMatch, sHex) {
      return String.fromCharCode(parseInt(sHex, 16));
    };
    return str.replace(RFC2045Decode1, "").replace(RFC2045Decode2IN, RFC2045Decode2OUT);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/quoted_printable_encode.js
  function quoted_printable_encode(str) {
    const hexChars = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F"];
    const RFC2045Encode1IN = / \r\n|\r\n|[^!-<>-~ ]/gm;
    const RFC2045Encode1OUT = function(sMatch) {
      if (sMatch.length > 1) {
        return sMatch.replace(" ", "=20");
      }
      const chr2 = sMatch.charCodeAt(0);
      return "=" + hexChars[chr2 >>> 4 & 15] + hexChars[chr2 & 15];
    };
    const RFC2045Encode2IN = /.{1,72}(?!\r\n)[^=]{0,3}/g;
    const RFC2045Encode2OUT = function(sMatch) {
      if (sMatch.endsWith("\r\n")) {
        return sMatch;
      }
      return sMatch + "=\r\n";
    };
    str = str.replace(RFC2045Encode1IN, RFC2045Encode1OUT).replace(RFC2045Encode2IN, RFC2045Encode2OUT);
    if (str.endsWith("=\r\n")) {
      return str.slice(0, -3);
    }
    return str;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/quotemeta.js
  function quotemeta(str) {
    return (str + "").replace(/([.\\+*?[^\]$()])/g, "\\$1");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/sha1.js
  function sha1(str) {
    var _a, _b, _c, _d, _e, _f, _g2, _h, _i;
    let hash;
    try {
      const sha1sum = crypto_default.createHash("sha1");
      sha1sum.update(str);
      hash = sha1sum.digest("hex");
    } catch (_e2) {
      hash = void 0;
    }
    if (hash !== void 0) {
      return hash;
    }
    const _rotLeft = function(n, s) {
      const t4 = n << s | n >>> 32 - s;
      return t4;
    };
    const _cvtHex = function(val) {
      let str2 = "";
      let v = 0;
      for (let i2 = 7; i2 >= 0; i2--) {
        v = val >>> i2 * 4 & 15;
        str2 += v.toString(16);
      }
      return str2;
    };
    let blockstart = 0;
    let j = 0;
    const W = new Array(80).fill(0);
    let H0 = 1732584193;
    let H1 = 4023233417;
    let H2 = 2562383102;
    let H3 = 271733878;
    let H4 = 3285377520;
    let A = 0;
    let B = 0;
    let C = 0;
    let D = 0;
    let E = 0;
    let temp = 0;
    str = unescape(encodeURIComponent(str));
    const strLen = str.length;
    const wordArray = [];
    for (let i2 = 0; i2 < strLen - 3; i2 += 4) {
      j = str.charCodeAt(i2) << 24 | str.charCodeAt(i2 + 1) << 16 | str.charCodeAt(i2 + 2) << 8 | str.charCodeAt(i2 + 3);
      wordArray.push(j);
    }
    let i = 0;
    switch (strLen % 4) {
      case 0:
        i = 2147483648;
        break;
      case 1:
        i = str.charCodeAt(strLen - 1) << 24 | 8388608;
        break;
      case 2:
        i = str.charCodeAt(strLen - 2) << 24 | str.charCodeAt(strLen - 1) << 16 | 32768;
        break;
      case 3:
        i = str.charCodeAt(strLen - 3) << 24 | str.charCodeAt(strLen - 2) << 16 | str.charCodeAt(strLen - 1) << 8 | 128;
        break;
    }
    wordArray.push(i);
    while (wordArray.length % 16 !== 14) {
      wordArray.push(0);
    }
    wordArray.push(strLen >>> 29);
    wordArray.push(strLen << 3 & 4294967295);
    for (blockstart = 0; blockstart < wordArray.length; blockstart += 16) {
      for (i = 0; i < 16; i++) {
        W[i] = (_a = wordArray[blockstart + i]) != null ? _a : 0;
      }
      for (i = 16; i <= 79; i++) {
        W[i] = _rotLeft(((_b = W[i - 3]) != null ? _b : 0) ^ ((_c = W[i - 8]) != null ? _c : 0) ^ ((_d = W[i - 14]) != null ? _d : 0) ^ ((_e = W[i - 16]) != null ? _e : 0), 1);
      }
      A = H0;
      B = H1;
      C = H2;
      D = H3;
      E = H4;
      for (i = 0; i <= 19; i++) {
        temp = _rotLeft(A, 5) + (B & C | ~B & D) + E + ((_f = W[i]) != null ? _f : 0) + 1518500249 & 4294967295;
        E = D;
        D = C;
        C = _rotLeft(B, 30);
        B = A;
        A = temp;
      }
      for (i = 20; i <= 39; i++) {
        temp = _rotLeft(A, 5) + (B ^ C ^ D) + E + ((_g2 = W[i]) != null ? _g2 : 0) + 1859775393 & 4294967295;
        E = D;
        D = C;
        C = _rotLeft(B, 30);
        B = A;
        A = temp;
      }
      for (i = 40; i <= 59; i++) {
        temp = _rotLeft(A, 5) + (B & C | B & D | C & D) + E + ((_h = W[i]) != null ? _h : 0) + 2400959708 & 4294967295;
        E = D;
        D = C;
        C = _rotLeft(B, 30);
        B = A;
        A = temp;
      }
      for (i = 60; i <= 79; i++) {
        temp = _rotLeft(A, 5) + (B ^ C ^ D) + E + ((_i = W[i]) != null ? _i : 0) + 3395469782 & 4294967295;
        E = D;
        D = C;
        C = _rotLeft(B, 30);
        B = A;
        A = temp;
      }
      H0 = H0 + A & 4294967295;
      H1 = H1 + B & 4294967295;
      H2 = H2 + C & 4294967295;
      H3 = H3 + D & 4294967295;
      H4 = H4 + E & 4294967295;
    }
    const hashHex = _cvtHex(H0) + _cvtHex(H1) + _cvtHex(H2) + _cvtHex(H3) + _cvtHex(H4);
    return hashHex.toLowerCase();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/sha1_file.js
  function sha1_file(str_filename) {
    const buf = file_get_contents(str_filename);
    if (buf === false) {
      return false;
    }
    return sha1(buf);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/similar_text.js
  function similar_text(first, second, percent) {
    if (first === null || second === null || typeof first === "undefined" || typeof second === "undefined") {
      return 0;
    }
    const firstValue = String(first);
    const secondValue = String(second);
    let pos1 = 0;
    let pos2 = 0;
    let max2 = 0;
    const firstLength = firstValue.length;
    const secondLength = secondValue.length;
    let sum = 0;
    for (let p = 0; p < firstLength; p++) {
      for (let q = 0; q < secondLength; q++) {
        let l = 0;
        for (l = 0; p + l < firstLength && q + l < secondLength && firstValue.charAt(p + l) === secondValue.charAt(q + l); l++) {
        }
        if (l > max2) {
          max2 = l;
          pos1 = p;
          pos2 = q;
        }
      }
    }
    sum = max2;
    if (sum) {
      if (pos1 && pos2) {
        sum += similar_text(firstValue.substr(0, pos1), secondValue.substr(0, pos2));
      }
      if (pos1 + max2 < firstLength && pos2 + max2 < secondLength) {
        sum += similar_text(firstValue.substr(pos1 + max2, firstLength - pos1 - max2), secondValue.substr(pos2 + max2, secondLength - pos2 - max2));
      }
    }
    if (!percent) {
      return sum;
    }
    return sum * 200 / (firstLength + secondLength);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/soundex.js
  function soundex(str) {
    const input = String(str).toUpperCase();
    if (!input) {
      return "";
    }
    const sdx = [0, 0, 0, 0];
    const m = {
      B: 1,
      F: 1,
      P: 1,
      V: 1,
      C: 2,
      G: 2,
      J: 2,
      K: 2,
      Q: 2,
      S: 2,
      X: 2,
      Z: 2,
      D: 3,
      T: 3,
      L: 4,
      M: 5,
      N: 5,
      R: 6
    };
    let i = 0;
    let s = 0;
    let p = 0;
    let c = input.charAt(i++);
    while (c && s < 4) {
      const j = m[c];
      if (j) {
        if (j !== p) {
          sdx[s++] = p = j;
        }
      } else {
        s += Number(i === 1);
        p = 0;
      }
      c = input.charAt(i++);
    }
    sdx[0] = input.charAt(0);
    return sdx.join("");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/split.js
  function split(delimiter, string) {
    return explode(delimiter, string);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/sscanf.js
  function sscanf(str, format, ...refs) {
    var _a;
    const retArr = [];
    const _NWS = /\S/;
    let digit;
    let input = str;
    const _setExtraConversionSpecs = function(offset) {
      const matches = format.slice(offset).match(/%[cdeEufgosxX]/g);
      if (matches) {
        let lgth = matches.length;
        while (lgth--) {
          retArr.push(null);
        }
      }
      return _finish();
    };
    const _finish = function() {
      var _a2;
      if (refs.length === 0) {
        return retArr;
      }
      let i = 0;
      for (; i < retArr.length; ++i) {
        const ref = refs[i];
        if (!ref) {
          break;
        }
        ref.value = (_a2 = retArr[i]) != null ? _a2 : null;
      }
      return i;
    };
    const _addNext = function(j, regex, cb) {
      var _a2, _b, _c;
      if (assign) {
        const remaining = input.slice(j);
        const check = width ? remaining.slice(0, width) : remaining;
        const match = regex.exec(check);
        const key2 = digit !== void 0 ? digit : retArr.length;
        const nextValue = match ? cb ? cb(...match) : (_a2 = match[0]) != null ? _a2 : null : null;
        retArr[key2] = nextValue;
        if (nextValue === null) {
          throw new Error("No match in string");
        }
        return j + ((_c = (_b = match == null ? void 0 : match[0]) == null ? void 0 : _b.length) != null ? _c : 0);
      }
      return j;
    };
    if (str === void 0 || format === void 0) {
      throw new Error("Not enough arguments passed to sscanf");
    }
    let width = 0;
    let assign = true;
    for (let i = 0, j = 0; i < format.length; i++) {
      width = 0;
      assign = true;
      if (format.charAt(i) === "%") {
        if (format.charAt(i + 1) === "%") {
          if (input.charAt(j) === "%") {
            ++i;
            ++j;
            continue;
          }
          return _setExtraConversionSpecs(i + 2);
        }
        const prePattern = /^(?:(\d+)\$)?(\*)?(\d*)([hlL]?)/g;
        const preConvs = prePattern.exec(format.slice(i + 1));
        if (!preConvs) {
          throw new Error("Unexpected format in sscanf()");
        }
        const tmpDigit = digit;
        if (tmpDigit && preConvs[1] === void 0) {
          let msg = "All groups in sscanf() must be expressed as numeric if ";
          msg += "any have already been used";
          throw new Error(msg);
        }
        digit = preConvs[1] ? parseInt(preConvs[1], 10) - 1 : void 0;
        assign = !preConvs[2];
        width = parseInt((_a = preConvs[3]) != null ? _a : "", 10);
        const sizeCode = preConvs[4];
        i += prePattern.lastIndex;
        if (sizeCode) {
          switch (sizeCode) {
            case "h":
            case "l":
            case "L":
              break;
            default:
              throw new Error("Unexpected size specifier in sscanf()!");
          }
        }
        try {
          switch (format.charAt(i + 1)) {
            case "F":
              break;
            case "g":
              break;
            case "G":
              break;
            case "b":
              break;
            case "i": {
              const pattern = /([+-])?(?:(?:0x([\da-fA-F]+))|(?:0([0-7]+))|(\d+))/;
              j = _addNext(j, pattern, function(num, _sign, hex, oct) {
                return hex ? parseInt(num, 16) : oct ? parseInt(num, 8) : parseInt(num, 10);
              });
              break;
            }
            case "n":
              retArr[digit !== void 0 ? digit : retArr.length - 1] = j;
              break;
            // DOCUMENTED UNDER SPRINTF
            case "c":
              j = _addNext(j, new RegExp(".{1," + (width || 1) + "}"));
              break;
            case "D":
            case "d":
              j = _addNext(j, /([+-])?(?:0*)(\d+)/, function(_num, sign, dec) {
                const decInt = parseInt((sign || "") + dec, 10);
                if (decInt < 0) {
                  return decInt < -2147483648 ? -2147483648 : decInt;
                } else {
                  return decInt < 2147483647 ? decInt : 2147483647;
                }
              });
              break;
            case "f":
            case "E":
            case "e":
              j = _addNext(j, /([+-])?(?:0*)(\d*\.?\d*(?:[eE]?\d+)?)/, function(_num, sign, dec) {
                if (dec === ".") {
                  return null;
                }
                return parseFloat((sign || "") + dec);
              });
              break;
            case "u":
              j = _addNext(j, /([+-])?(?:0*)(\d+)/, function(_num, sign, dec) {
                const decInt = parseInt(dec, 10);
                if (sign === "-") {
                  return 4294967296 - decInt;
                } else {
                  return decInt < 4294967295 ? decInt : 4294967295;
                }
              });
              break;
            case "o":
              j = _addNext(j, /([+-])?(?:0([0-7]+))/, function(num) {
                return parseInt(num, 8);
              });
              break;
            case "s":
              j = _addNext(j, /\S+/);
              break;
            case "X":
            case "x":
              j = _addNext(j, /([+-])?(?:(?:0x)?([\da-fA-F]+))/, function(num) {
                return parseInt(num, 16);
              });
              break;
            case "":
              throw new Error("Missing character after percent mark in sscanf() format argument");
            default:
              throw new Error("Unrecognized character after percent mark in sscanf() format argument");
          }
        } catch (e) {
          if (e === "No match in string") {
            return _setExtraConversionSpecs(i + 2);
          }
        }
        ++i;
      } else if (format.charAt(i) !== input.charAt(j)) {
        _NWS.lastIndex = 0;
        if (_NWS.test(input.charAt(j)) || input.charAt(j) === "") {
          return _setExtraConversionSpecs(i + 1);
        } else {
          input = input.slice(0, j) + input.slice(j + 1);
          i--;
        }
      } else {
        j++;
      }
    }
    return _finish();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/str_getcsv.js
  function str_getcsv(input, delimiter, enclosure, escapeCharacter) {
    var _a;
    let i = 0;
    let inpLen = 0;
    const output = [];
    const _backwards = function(str) {
      return str.split("").reverse().join("");
    };
    const _pq = function(str) {
      return String(str).replace(/([\\.+*?[^\]$(){}=!<>|:])/g, "\\$1");
    };
    const delimiterValue = delimiter || ",";
    const enclosureValue = enclosure || '"';
    const escapeValue = escapeCharacter || "\\";
    const pqEnc = _pq(enclosureValue);
    const pqEsc = _pq(escapeValue);
    const trimmedInput = input.replace(new RegExp("^\\s*" + pqEnc), "").replace(new RegExp(pqEnc + "\\s*$"), "");
    const entries = _backwards(trimmedInput).split(new RegExp(pqEnc + "\\s*" + _pq(delimiterValue) + "\\s*" + pqEnc + "(?!" + pqEsc + ")", "g")).reverse();
    for (i = 0, inpLen = entries.length; i < inpLen; i++) {
      output.push(_backwards((_a = entries[i]) != null ? _a : "").replace(new RegExp(pqEsc + pqEnc, "g"), enclosureValue));
    }
    return output;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/str_ireplace.js
  var asArray = (value) => Array.isArray(value) ? [...value] : [value];
  function str_ireplace(search, replace, subject, countObj) {
    var _a, _b, _c, _d, _e, _f;
    const loweredSearch = Array.isArray(search) ? search.map((item) => item.toLowerCase()) : search.toLowerCase();
    const loweredSubject = Array.isArray(subject) ? subject.map((item) => item.toLowerCase()) : subject.toLowerCase();
    const osa = Array.isArray(subject);
    const f = asArray(loweredSearch);
    const s = asArray(loweredSubject);
    const os = asArray(subject);
    let r = asArray(replace);
    if (Array.isArray(loweredSearch) && typeof replace === "string") {
      r = loweredSearch.map(() => replace);
    }
    if (countObj) {
      countObj.value = 0;
    }
    for (let i = 0, sl = s.length; i < sl; i++) {
      if (s[i] === "") {
        continue;
      }
      for (let j = 0, fl = f.length; j < fl; j++) {
        const searchTerm = (_a = f[j]) != null ? _a : "";
        if (searchTerm === "") {
          continue;
        }
        const temp = (_b = s[i]) != null ? _b : "";
        const repl = (_c = r[j]) != null ? _c : "";
        s[i] = temp.replaceAll(searchTerm, repl);
        const otemp = (_d = os[i]) != null ? _d : "";
        const oi = temp.indexOf(searchTerm);
        const ofjl = searchTerm.length;
        if (oi >= 0) {
          os[i] = otemp.replaceAll(otemp.substr(oi, ofjl), repl);
        }
        if (countObj) {
          countObj.value = ((_e = countObj.value) != null ? _e : 0) + temp.split(searchTerm).length - 1;
        }
      }
    }
    return osa ? os : (_f = os[0]) != null ? _f : "";
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/str_pad.js
  function str_pad(input, padLength, padString, padType) {
    let half = "";
    let padToGo;
    const _strPadRepeater = function(s, len) {
      let collect = "";
      while (collect.length < len) {
        collect += s;
      }
      collect = collect.substr(0, len);
      return collect;
    };
    input += "";
    padString = padString !== void 0 ? padString : " ";
    if (padType !== "STR_PAD_LEFT" && padType !== "STR_PAD_RIGHT" && padType !== "STR_PAD_BOTH") {
      padType = "STR_PAD_RIGHT";
    }
    if ((padToGo = padLength - input.length) > 0) {
      if (padType === "STR_PAD_LEFT") {
        input = _strPadRepeater(padString, padToGo) + input;
      } else if (padType === "STR_PAD_RIGHT") {
        input = input + _strPadRepeater(padString, padToGo);
      } else if (padType === "STR_PAD_BOTH") {
        half = _strPadRepeater(padString, Math.ceil(padToGo / 2));
        input = half + input + half;
        input = input.substr(0, padLength);
      }
    }
    return input;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/str_repeat.js
  function str_repeat(input, multiplier) {
    let y = "";
    while (true) {
      if (multiplier & 1) {
        y += input;
      }
      multiplier >>= 1;
      if (multiplier) {
        input += input;
      } else {
        break;
      }
    }
    return y;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/str_replace.js
  var asArray2 = (value) => Array.isArray(value) ? [...value] : [value];
  function str_replace(search, replace, subject, countObj) {
    var _a, _b, _c;
    let i = 0;
    let j = 0;
    let temp = "";
    let repl = "";
    let sl = 0;
    let fl = 0;
    const f = asArray2(search);
    let r = asArray2(replace);
    const s = asArray2(subject);
    const sa = Array.isArray(subject);
    if (Array.isArray(search) && typeof replace === "string") {
      temp = replace;
      const replaceArr = [];
      for (i = 0; i < search.length; i += 1) {
        replaceArr[i] = temp;
      }
      temp = "";
      r = [...replaceArr];
    }
    if (typeof countObj !== "undefined") {
      countObj.value = 0;
    }
    for (i = 0, sl = s.length; i < sl; i++) {
      if (s[i] === void 0 || s[i] === "") {
        continue;
      }
      for (j = 0, fl = f.length; j < fl; j++) {
        const findValue = f[j];
        if (findValue === void 0 || findValue === "") {
          continue;
        }
        temp = ((_a = s[i]) != null ? _a : "") + "";
        const replacement = r[j];
        repl = replacement != null ? replacement : "";
        s[i] = temp.replaceAll(findValue, repl);
        if (typeof countObj !== "undefined") {
          countObj.value = ((_b = countObj.value) != null ? _b : 0) + temp.split(findValue).length - 1;
        }
      }
    }
    return sa ? s : (_c = s[0]) != null ? _c : "";
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/str_rot13.js
  function str_rot13(str) {
    return (str + "").replace(/[a-z]/gi, function(s) {
      return String.fromCharCode(s.charCodeAt(0) + (s.toLowerCase() < "n" ? 13 : -13));
    });
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/str_shuffle.js
  function str_shuffle(...providedArgs) {
    if (providedArgs.length === 0) {
      throw new Error("Wrong parameter count for str_shuffle()");
    }
    const [input] = providedArgs;
    if (input === null) {
      return "";
    }
    let str = String(input);
    let newStr = "";
    let rand2;
    let i = str.length;
    while (i) {
      rand2 = Math.floor(Math.random() * i);
      newStr += str.charAt(rand2);
      str = str.substring(0, rand2) + str.substr(rand2 + 1);
      i--;
    }
    return newStr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/str_split.js
  function str_split(string, splitLength) {
    const normalizedSplitLength = splitLength === null || typeof splitLength === "undefined" ? 1 : Number(splitLength);
    if (string === null || normalizedSplitLength < 1 || Number.isNaN(normalizedSplitLength)) {
      return false;
    }
    const input = String(string);
    const chunks = [];
    let pos2 = 0;
    const len = input.length;
    while (pos2 < len) {
      chunks.push(input.slice(pos2, pos2 += normalizedSplitLength));
    }
    return chunks;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/str_word_count.js
  function str_word_count(str, format, charlist) {
    var _a;
    const len = str.length;
    const cl = (_a = charlist == null ? void 0 : charlist.length) != null ? _a : 0;
    let chr2 = "";
    let tmpStr = "";
    let c = "";
    const wArr = [];
    let wC = 0;
    const assoc = {};
    let aC = 0;
    let reg = null;
    let match = false;
    const _pregQuote = function(value) {
      return (value + "").replace(/([\\.+*?[^\]$(){}=!<>|:])/g, "\\$1");
    };
    const _getWholeChar = function(value, index) {
      const code = value.charCodeAt(index);
      if (code < 55296 || code > 57343) {
        return value.charAt(index);
      }
      if (code >= 55296 && code <= 56319) {
        if (value.length <= index + 1) {
          throw new Error("High surrogate without following low surrogate");
        }
        const next2 = value.charCodeAt(index + 1);
        if (next2 < 56320 || next2 > 57343) {
          throw new Error("High surrogate without following low surrogate");
        }
        return value.charAt(index) + value.charAt(index + 1);
      }
      if (index === 0) {
        throw new Error("Low surrogate without preceding high surrogate");
      }
      const prev2 = value.charCodeAt(index - 1);
      if (prev2 < 55296 || prev2 > 56319) {
        throw new Error("Low surrogate without preceding high surrogate");
      }
      return false;
    };
    if (cl && typeof charlist === "string") {
      const firstChar = _getWholeChar(charlist, 0);
      let pattern = "^(" + _pregQuote(firstChar === false ? "" : firstChar);
      for (let i = 1; i < cl; i++) {
        const wholeChar = _getWholeChar(charlist, i);
        if (wholeChar === false) {
          continue;
        }
        chr2 = wholeChar;
        pattern += "|" + _pregQuote(chr2);
      }
      pattern += ")$";
      reg = new RegExp(pattern);
    }
    for (let i = 0; i < len; i++) {
      const wholeChar = _getWholeChar(str, i);
      if (wholeChar === false) {
        continue;
      }
      c = wholeChar;
      match = ctype_alpha(c) || reg !== null && reg.test(c) || i !== 0 && i !== len - 1 && c === "-" || i !== 0 && c === "'";
      if (match) {
        if (tmpStr === "" && format === 2) {
          aC = i;
        }
        tmpStr = tmpStr + c;
      }
      if (i === len - 1 || !match && tmpStr !== "") {
        if (format !== 2) {
          wArr.push(tmpStr);
        } else {
          assoc[aC] = tmpStr;
        }
        tmpStr = "";
        wC++;
      }
    }
    if (!format) {
      return wC;
    } else if (format === 1) {
      return wArr;
    } else if (format === 2) {
      return assoc;
    }
    throw new Error("You have supplied an incorrect format");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strcasecmp.js
  function strcasecmp(fString1, fString2) {
    const string1 = (fString1 + "").toLowerCase();
    const string2 = (fString2 + "").toLowerCase();
    if (string1 > string2) {
      return 1;
    } else if (string1 === string2) {
      return 0;
    }
    return -1;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strstr.js
  function strstr(haystack, needle, bool) {
    let pos2 = 0;
    haystack += "";
    pos2 = haystack.indexOf(needle);
    if (pos2 === -1) {
      return false;
    } else {
      if (bool) {
        return haystack.substr(0, pos2);
      } else {
        return haystack.slice(pos2);
      }
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strchr.js
  function strchr(haystack, needle, bool) {
    return strstr(haystack, needle, bool);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strcmp.js
  function strcmp(str1, str2) {
    return str1 === str2 ? 0 : str1 > str2 ? 1 : -1;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strcoll.js
  function strcoll(str1, str2) {
    setlocale("LC_ALL", 0);
    const localeCollation = getPhpLocaleGroup("LC_COLLATE", "LC_COLLATE");
    if (!localeCollation) {
      return str1.localeCompare(str2);
    }
    const cmp = localeCollation.LC_COLLATE;
    if (typeof cmp !== "function") {
      return str1.localeCompare(str2);
    }
    return cmp(str1, str2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strcspn.js
  function strcspn(str, mask, start, length) {
    start = start || 0;
    length = typeof length === "undefined" ? str.length : length || 0;
    if (start < 0) {
      start = str.length + start;
    }
    if (length < 0) {
      length = str.length - start + length;
    }
    const e = Math.min(str.length, start + length);
    if (start < 0 || start >= str.length || length <= 0) {
      return 0;
    }
    let lgth = 0;
    for (let i = start; i < e; i++) {
      if (mask.includes(str.charAt(i))) {
        break;
      }
      ++lgth;
    }
    return lgth;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strip_tags.js
  function strip_tags(input, allowed) {
    allowed = (((allowed || "") + "").toLowerCase().match(/<[a-z][a-z0-9]*>/g) || []).join("");
    const tags = /<\/?([a-z0-9]*)\b[^>]*>?/gi;
    const commentsAndPhpTags = /<!--[\s\S]*?-->|<\?(?:php)?[\s\S]*?\?>/gi;
    let after = _phpCastString(input);
    after = after.endsWith("<") ? after.slice(0, -1) : after;
    while (true) {
      const before = after;
      after = before.replace(commentsAndPhpTags, "").replace(tags, function($0, $1) {
        return allowed.includes("<" + $1.toLowerCase() + ">") ? $0 : "";
      });
      if (before === after) {
        return after;
      }
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/stripos.js
  function stripos(fHaystack, fNeedle, fOffset) {
    const haystack = (fHaystack + "").toLowerCase();
    const needle = (fNeedle + "").toLowerCase();
    let index = 0;
    if ((index = haystack.indexOf(needle, fOffset)) !== -1) {
      return index;
    }
    return false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/stripslashes.js
  function stripslashes(str) {
    return (str + "").replace(/\\(.?)/g, function(s, n1) {
      switch (n1) {
        case "\\":
          return "\\";
        case "0":
          return "\0";
        case "":
          return "";
        default:
          return n1;
      }
    });
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/stristr.js
  function stristr(haystack, needle, bool) {
    let pos2 = 0;
    haystack += "";
    pos2 = haystack.toLowerCase().indexOf((needle + "").toLowerCase());
    if (pos2 === -1) {
      return false;
    } else {
      if (bool) {
        return haystack.substr(0, pos2);
      } else {
        return haystack.slice(pos2);
      }
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strlen.js
  function strlen(string) {
    if (typeof string === "undefined") {
      throw new Error("strlen() expects exactly 1 argument, 0 given");
    }
    const str = string + "";
    const iniVal = ini_get("unicode.semantics") || "off";
    if (iniVal === "off") {
      return str.length;
    }
    let i = 0;
    let lgth = 0;
    const getWholeChar = function(str2, i2) {
      const code = str2.charCodeAt(i2);
      if (code >= 55296 && code <= 56319) {
        if (str2.length <= i2 + 1) {
          throw new Error("High surrogate without following low surrogate");
        }
        const next2 = str2.charCodeAt(i2 + 1);
        if (next2 < 56320 || next2 > 57343) {
          throw new Error("High surrogate without following low surrogate");
        }
        return str2.charAt(i2) + str2.charAt(i2 + 1);
      } else if (code >= 56320 && code <= 57343) {
        if (i2 === 0) {
          throw new Error("Low surrogate without preceding high surrogate");
        }
        const prev2 = str2.charCodeAt(i2 - 1);
        if (prev2 < 55296 || prev2 > 56319) {
          throw new Error("Low surrogate without preceding high surrogate");
        }
        return false;
      }
      return str2.charAt(i2);
    };
    for (i = 0, lgth = 0; i < str.length; i++) {
      if (getWholeChar(str, i) === false) {
        continue;
      }
      lgth++;
    }
    return lgth;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strncasecmp.js
  function strncasecmp(argStr1, argStr2, len) {
    let diff;
    let i = 0;
    const str1 = (argStr1 + "").toLowerCase().substr(0, len);
    const str2 = (argStr2 + "").toLowerCase().substr(0, len);
    if (str1.length !== str2.length) {
      if (str1.length < str2.length) {
        len = str1.length;
        if (str2.substr(0, str1.length) === str1) {
          return str1.length - str2.length;
        }
      } else {
        len = str2.length;
        if (str1.substr(0, str2.length) === str2) {
          return str1.length - str2.length;
        }
      }
    } else {
      len = str1.length;
    }
    for (diff = 0, i = 0; i < len; i++) {
      diff = str1.charCodeAt(i) - str2.charCodeAt(i);
      if (diff !== 0) {
        return diff;
      }
    }
    return 0;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strncmp.js
  function strncmp(str1, str2, lgth) {
    const s1 = (str1 + "").substr(0, lgth);
    const s2 = (str2 + "").substr(0, lgth);
    return s1 === s2 ? 0 : s1 > s2 ? 1 : -1;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strpbrk.js
  function strpbrk(haystack, charList) {
    for (let i = 0, len = haystack.length; i < len; ++i) {
      if (charList.includes(haystack.charAt(i))) {
        return haystack.slice(i);
      }
    }
    return false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strpos.js
  function strpos(haystack, needle, offset) {
    const i = (haystack + "").indexOf(needle, offset || 0);
    return i === -1 ? false : i;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strrchr.js
  function strrchr(haystack, needle) {
    let pos2 = 0;
    if (typeof needle !== "string") {
      needle = String.fromCharCode(parseInt(needle, 10));
    }
    needle = needle.charAt(0);
    pos2 = haystack.lastIndexOf(needle);
    if (pos2 === -1) {
      return false;
    }
    return haystack.substr(pos2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strrev.js
  function strrev(string) {
    string = string + "";
    const chars = [
      "\uDC00-\uDFFF",
      "\u0300-\u036F",
      "\u0483-\u0489",
      "\u0591-\u05BD",
      "\u05BF",
      "\u05C1",
      "\u05C2",
      "\u05C4",
      "\u05C5",
      "\u05C7",
      "\u0610-\u061A",
      "\u064B-\u065E",
      "\u0670",
      "\u06D6-\u06DC",
      "\u06DE-\u06E4",
      "\u06E7\u06E8",
      "\u06EA-\u06ED",
      "\u0711",
      "\u0730-\u074A",
      "\u07A6-\u07B0",
      "\u07EB-\u07F3",
      "\u0901-\u0903",
      "\u093C",
      "\u093E-\u094D",
      "\u0951-\u0954",
      "\u0962",
      "\u0963",
      "\u0981-\u0983",
      "\u09BC",
      "\u09BE-\u09C4",
      "\u09C7",
      "\u09C8",
      "\u09CB-\u09CD",
      "\u09D7",
      "\u09E2",
      "\u09E3",
      "\u0A01-\u0A03",
      "\u0A3C",
      "\u0A3E-\u0A42",
      "\u0A47",
      "\u0A48",
      "\u0A4B-\u0A4D",
      "\u0A51",
      "\u0A70",
      "\u0A71",
      "\u0A75",
      "\u0A81-\u0A83",
      "\u0ABC",
      "\u0ABE-\u0AC5",
      "\u0AC7-\u0AC9",
      "\u0ACB-\u0ACD",
      "\u0AE2",
      "\u0AE3",
      "\u0B01-\u0B03",
      "\u0B3C",
      "\u0B3E-\u0B44",
      "\u0B47",
      "\u0B48",
      "\u0B4B-\u0B4D",
      "\u0B56",
      "\u0B57",
      "\u0B62",
      "\u0B63",
      "\u0B82",
      "\u0BBE-\u0BC2",
      "\u0BC6-\u0BC8",
      "\u0BCA-\u0BCD",
      "\u0BD7",
      "\u0C01-\u0C03",
      "\u0C3E-\u0C44",
      "\u0C46-\u0C48",
      "\u0C4A-\u0C4D",
      "\u0C55",
      "\u0C56",
      "\u0C62",
      "\u0C63",
      "\u0C82",
      "\u0C83",
      "\u0CBC",
      "\u0CBE-\u0CC4",
      "\u0CC6-\u0CC8",
      "\u0CCA-\u0CCD",
      "\u0CD5",
      "\u0CD6",
      "\u0CE2",
      "\u0CE3",
      "\u0D02",
      "\u0D03",
      "\u0D3E-\u0D44",
      "\u0D46-\u0D48",
      "\u0D4A-\u0D4D",
      "\u0D57",
      "\u0D62",
      "\u0D63",
      "\u0D82",
      "\u0D83",
      "\u0DCA",
      "\u0DCF-\u0DD4",
      "\u0DD6",
      "\u0DD8-\u0DDF",
      "\u0DF2",
      "\u0DF3",
      "\u0E31",
      "\u0E34-\u0E3A",
      "\u0E47-\u0E4E",
      "\u0EB1",
      "\u0EB4-\u0EB9",
      "\u0EBB",
      "\u0EBC",
      "\u0EC8-\u0ECD",
      "\u0F18",
      "\u0F19",
      "\u0F35",
      "\u0F37",
      "\u0F39",
      "\u0F3E",
      "\u0F3F",
      "\u0F71-\u0F84",
      "\u0F86",
      "\u0F87",
      "\u0F90-\u0F97",
      "\u0F99-\u0FBC",
      "\u0FC6",
      "\u102B-\u103E",
      "\u1056-\u1059",
      "\u105E-\u1060",
      "\u1062-\u1064",
      "\u1067-\u106D",
      "\u1071-\u1074",
      "\u1082-\u108D",
      "\u108F",
      "\u135F",
      "\u1712-\u1714",
      "\u1732-\u1734",
      "\u1752",
      "\u1753",
      "\u1772",
      "\u1773",
      "\u17B6-\u17D3",
      "\u17DD",
      "\u180B-\u180D",
      "\u18A9",
      "\u1920-\u192B",
      "\u1930-\u193B",
      "\u19B0-\u19C0",
      "\u19C8",
      "\u19C9",
      "\u1A17-\u1A1B",
      "\u1B00-\u1B04",
      "\u1B34-\u1B44",
      "\u1B6B-\u1B73",
      "\u1B80-\u1B82",
      "\u1BA1-\u1BAA",
      "\u1C24-\u1C37",
      "\u1DC0-\u1DE6",
      "\u1DFE",
      "\u1DFF",
      "\u20D0-\u20F0",
      "\u2DE0-\u2DFF",
      "\u302A-\u302F",
      "\u3099",
      "\u309A",
      "\uA66F-\uA672",
      "\uA67C",
      "\uA67D",
      "\uA802",
      "\uA806",
      "\uA80B",
      "\uA823-\uA827",
      "\uA880",
      "\uA881",
      "\uA8B4-\uA8C4",
      "\uA926-\uA92D",
      "\uA947-\uA953",
      "\uAA29-\uAA36",
      "\uAA43",
      "\uAA4C",
      "\uAA4D",
      "\uFB1E",
      "\uFE00-\uFE0F",
      "\uFE20-\uFE26"
    ];
    const graphemeExtend = new RegExp("(.)([" + chars.join("") + "]+)", "g");
    string = string.replace(graphemeExtend, "$2$1");
    return string.split("").reverse().join("");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strripos.js
  function strripos(haystack, needle, offset) {
    haystack = (haystack + "").toLowerCase();
    needle = (needle + "").toLowerCase();
    let i = -1;
    if (typeof offset === "number") {
      i = (haystack + "").slice(offset).lastIndexOf(needle);
      if (i !== -1) {
        i += offset;
      }
    } else {
      i = (haystack + "").lastIndexOf(needle);
    }
    return i >= 0 ? i : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strrpos.js
  function strrpos(haystack, needle, offset) {
    let i = -1;
    if (typeof offset === "number") {
      i = (haystack + "").slice(offset).lastIndexOf(needle);
      if (i !== -1) {
        i += offset;
      }
    } else {
      i = (haystack + "").lastIndexOf(needle);
    }
    return i >= 0 ? i : false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strspn.js
  function strspn(str1, str2, start, lgth) {
    let found;
    let stri;
    let strj;
    let j = 0;
    let i = 0;
    start = start ? start < 0 ? str1.length + start : start : 0;
    lgth = lgth ? lgth < 0 ? str1.length + lgth - start : lgth : str1.length - start;
    str1 = str1.substr(start, lgth);
    for (i = 0; i < str1.length; i++) {
      found = 0;
      stri = str1.substring(i, i + 1);
      for (j = 0; j <= str2.length; j++) {
        strj = str2.substring(j, j + 1);
        if (stri === strj) {
          found = 1;
          break;
        }
      }
      if (found !== 1) {
        return i;
      }
    }
    return i;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strtok.js
  function strtok(str, tokens) {
    if (typeof tokens === "undefined") {
      tokens = str;
      str = getPhpRuntimeString("strtokleftOver", "");
    }
    if (str.length === 0) {
      return false;
    }
    if (tokens.includes(str.charAt(0))) {
      return strtok(str.substring(1), tokens);
    }
    let i = 0;
    for (; i < str.length; i++) {
      if (tokens.includes(str.charAt(i))) {
        break;
      }
    }
    setPhpRuntimeEntry("strtokleftOver", str.substring(i + 1));
    return str.substring(0, i);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strtolower.js
  function strtolower(str) {
    if (typeof str === "undefined") {
      throw new Error("strtolower() expects exactly 1 argument, 0 given");
    }
    return (str + "").toLowerCase();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strtoupper.js
  function strtoupper(str) {
    if (typeof str === "undefined") {
      throw new Error("strtoupper() expects exactly 1 argument, 0 given");
    }
    return (str + "").toUpperCase();
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/strtr.js
  function strtr(str, trFrom, trTo) {
    let fr = "";
    let i = 0;
    let j = 0;
    let lenStr = 0;
    let lenFrom = 0;
    let sortByReference = false;
    let istr = "";
    const tmpFrom = [];
    const tmpTo = [];
    let ret = "";
    let match = false;
    if (typeof trFrom === "object" && !Array.isArray(trFrom)) {
      sortByReference = ini_set("locutus.sortByReference", false);
      const sorted = krsort(trFrom);
      ini_set("locutus.sortByReference", sortByReference);
      if (typeof sorted === "object") {
        for (fr in sorted) {
          if (sorted.hasOwnProperty(fr)) {
            tmpFrom.push(fr);
            tmpTo.push(sorted[fr]);
          }
        }
      }
      trFrom = tmpFrom;
      trTo = tmpTo;
    }
    lenStr = str.length;
    lenFrom = typeof trFrom === "string" ? trFrom.length : trFrom.length;
    const fromStr = typeof trFrom === "string" ? trFrom : null;
    const fromArr = Array.isArray(trFrom) ? trFrom : null;
    const toStr = typeof trTo === "string" ? trTo : null;
    const toArr = Array.isArray(trTo) ? trTo : null;
    for (i = 0; i < lenStr; i++) {
      match = false;
      if (fromStr) {
        istr = str.charAt(i);
        for (j = 0; j < lenFrom; j++) {
          if (istr === fromStr.charAt(j)) {
            match = true;
            break;
          }
        }
      } else if (fromArr) {
        for (j = 0; j < lenFrom; j++) {
          const fromVal = fromArr[j];
          if (fromVal === void 0) {
            continue;
          }
          if (str.substr(i, fromVal.length) === fromVal) {
            match = true;
            i = i + fromVal.length - 1;
            break;
          }
        }
      }
      if (match) {
        ret += toStr ? toStr.charAt(j) : toArr ? toArr[j] : "";
      } else {
        ret += str.charAt(i);
      }
    }
    return ret;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/substr.js
  function substr(input, start, len) {
    const str = _phpCastString(input);
    const multibyte = ini_get("unicode.semantics") === "on";
    const chars = multibyte ? str.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\s\S]/g) || [] : null;
    const inputLength = chars ? chars.length : str.length;
    let end2 = inputLength;
    if (start < 0) {
      start += end2;
    }
    if (typeof len !== "undefined") {
      if (len < 0) {
        end2 = len + end2;
      } else {
        end2 = len + start;
      }
    }
    if (start > inputLength || start < 0 || start > end2) {
      return false;
    }
    if (chars) {
      return chars.slice(start, end2).join("");
    }
    return str.slice(start, end2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/substr_compare.js
  function substr_compare(mainStr, str, offset, length, caseInsensitivity) {
    if (!offset && offset !== 0) {
      throw new Error("Missing offset for substr_compare()");
    }
    if (offset < 0) {
      offset = mainStr.length + offset;
    }
    if (length && length > mainStr.length - offset) {
      return false;
    }
    length = length || mainStr.length - offset;
    mainStr = mainStr.substr(offset, length);
    str = str.substr(0, length);
    if (caseInsensitivity) {
      mainStr = (mainStr + "").toLowerCase();
      str = (str + "").toLowerCase();
      if (mainStr === str) {
        return 0;
      }
      return mainStr > str ? 1 : -1;
    }
    return mainStr === str ? 0 : mainStr > str ? 1 : -1;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/substr_count.js
  function substr_count(haystack, needle, offset, length) {
    let cnt = 0;
    const normalizedHaystack = String(haystack);
    const normalizedNeedle = String(needle);
    const normalizedOffset = Number.isNaN(Number(offset)) ? 0 : Number(offset);
    const normalizedLength = Number.isNaN(Number(length)) ? 0 : Number(length);
    if (normalizedNeedle.length === 0) {
      return false;
    }
    let position = normalizedOffset - 1;
    while ((position = normalizedHaystack.indexOf(normalizedNeedle, position + 1)) !== -1) {
      if (normalizedLength > 0 && position + normalizedNeedle.length > normalizedLength) {
        return false;
      }
      cnt++;
    }
    return cnt;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/substr_replace.js
  function substr_replace(str, replace, start, length) {
    if (start < 0) {
      start = start + str.length;
    }
    length = length !== void 0 ? length : str.length;
    if (length < 0) {
      length = length + str.length - start;
    }
    return [str.slice(0, start), replace.substr(0, length), replace.slice(length), str.slice(start + length)].join("");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/trim.js
  function trim(str, charlist) {
    if (typeof str === "undefined") {
      throw new Error("trim() expects at least 1 argument, 0 given");
    }
    let whitespace = [
      " ",
      "\n",
      "\r",
      "	",
      "\f",
      "\v",
      "\xA0",
      "\u2000",
      "\u2001",
      "\u2002",
      "\u2003",
      "\u2004",
      "\u2005",
      "\u2006",
      "\u2007",
      "\u2008",
      "\u2009",
      "\u200A",
      "\u200B",
      "\u2028",
      "\u2029",
      "\u3000"
    ].join("");
    let l = 0;
    let i = 0;
    let strValue = str === null ? "" : String(str);
    if (charlist) {
      whitespace = (charlist + "").replace(/([[\]().?/*{}+$^:])/g, "$1");
    }
    l = strValue.length;
    for (i = 0; i < l; i++) {
      if (!whitespace.includes(strValue.charAt(i))) {
        strValue = strValue.substring(i);
        break;
      }
    }
    l = strValue.length;
    for (i = l - 1; i >= 0; i--) {
      if (!whitespace.includes(strValue.charAt(i))) {
        strValue = strValue.substring(0, i + 1);
        break;
      }
    }
    return whitespace.includes(strValue.charAt(0)) ? "" : strValue;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/ucfirst.js
  function ucfirst(str) {
    str += "";
    const f = str.charAt(0).toUpperCase();
    return f + str.substr(1);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/ucwords.js
  function ucwords(str) {
    return (str + "").replace(/^(.)|\s+(.)/g, function($1) {
      return $1.toUpperCase();
    });
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/vprintf.js
  function vprintf(format, ...restArgs) {
    let values = [];
    if (restArgs.length === 1 && Array.isArray(restArgs[0])) {
      values = restArgs[0];
    } else {
      values = restArgs;
    }
    const ret = sprintf(format, ...values);
    if (ret === false) {
      return 0;
    }
    echo(ret);
    return ret.length;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/vsprintf.js
  function vsprintf(format, args) {
    return sprintf(format, ...args);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/strings/wordwrap.js
  function wordwrap(...rawArgs) {
    var _a;
    let [str, intWidth, strBreak, cut] = rawArgs;
    intWidth = rawArgs.length >= 2 ? +(intWidth != null ? intWidth : 0) : 75;
    strBreak = rawArgs.length >= 3 ? "" + (strBreak != null ? strBreak : "") : "\n";
    cut = rawArgs.length >= 4 ? !!cut : false;
    let i;
    let j;
    let line;
    str += "";
    if (intWidth < 1) {
      return str;
    }
    const reLineBreaks = /\r\n|\n|\r/;
    const reBeginningUntilFirstWhitespace = /^\S*/;
    const reLastCharsWithOptionalTrailingWhitespace = /\S*(\s)?$/;
    const lines = str.split(reLineBreaks);
    const l = lines.length;
    let match;
    for (i = 0; i < l; lines[i++] += line) {
      line = (_a = lines[i]) != null ? _a : "";
      lines[i] = "";
      while (line.length > intWidth) {
        const slice = line.slice(0, intWidth + 1);
        let ltrim2 = 0;
        let rtrim2 = 0;
        match = slice.match(reLastCharsWithOptionalTrailingWhitespace);
        if (!match) {
          break;
        }
        if (match[1]) {
          j = intWidth;
          ltrim2 = 1;
        } else {
          j = slice.length - match[0].length;
          if (j) {
            rtrim2 = 1;
          }
          if (!j && cut && intWidth) {
            j = intWidth;
          }
          if (!j) {
            const charsUntilNextWhitespace = (line.slice(intWidth).match(reBeginningUntilFirstWhitespace) || [""])[0];
            j = slice.length + charsUntilNextWhitespace.length;
          }
        }
        lines[i] += line.slice(0, j - rtrim2);
        line = line.slice(j + ltrim2);
        lines[i] += line.length ? strBreak : "";
      }
    }
    return lines.join("\n");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/url/base64_decode.js
  function base64_decode(encodedData) {
    const decodeUTF8string = function(str) {
      return decodeURIComponent(str.split("").map(function(c) {
        return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(""));
    };
    const bufferValue = getPhpGlobalEntry("Buffer");
    if (isObjectLike(bufferValue)) {
      const bufferFrom = getPhpObjectEntry(bufferValue, "from");
      if (isPhpCallable(bufferFrom)) {
        const decoded = bufferFrom.call(bufferValue, String(encodedData), "base64");
        if (typeof decoded === "object" && decoded !== null) {
          const decodedToString = getPhpObjectEntry(decoded, "toString");
          if (isPhpCallable(decodedToString)) {
            const utf8Value = decodedToString.call(decoded, "utf-8");
            if (typeof utf8Value === "string") {
              return utf8Value;
            }
          }
        }
      }
    }
    const atobValue = getPhpGlobalCallable("atob");
    if (atobValue) {
      const decoded = atobValue(String(encodedData));
      if (typeof decoded === "string") {
        return decodeUTF8string(decoded);
      }
    }
    const b64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
    let o1;
    let o2;
    let o3;
    let h1;
    let h2;
    let h3;
    let h4;
    let bits;
    let i = 0;
    let ac = 0;
    let dec = "";
    const tmpArr = [];
    if (!encodedData) {
      return encodedData;
    }
    encodedData += "";
    do {
      h1 = b64.indexOf(encodedData.charAt(i++));
      h2 = b64.indexOf(encodedData.charAt(i++));
      h3 = b64.indexOf(encodedData.charAt(i++));
      h4 = b64.indexOf(encodedData.charAt(i++));
      bits = h1 << 18 | h2 << 12 | h3 << 6 | h4;
      o1 = bits >> 16 & 255;
      o2 = bits >> 8 & 255;
      o3 = bits & 255;
      if (h3 === 64) {
        tmpArr[ac++] = String.fromCharCode(o1);
      } else if (h4 === 64) {
        tmpArr[ac++] = String.fromCharCode(o1, o2);
      } else {
        tmpArr[ac++] = String.fromCharCode(o1, o2, o3);
      }
    } while (i < encodedData.length);
    dec = tmpArr.join("");
    return decodeUTF8string(dec.replace(/\0+$/, ""));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/url/base64_encode.js
  function base64_encode(stringToEncode) {
    const encodeUTF8string = function(str) {
      return encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function toSolidBytes(_match, p1) {
        return String.fromCharCode(Number.parseInt(p1, 16));
      });
    };
    const bufferValue = getPhpGlobalEntry("Buffer");
    if (isObjectLike(bufferValue)) {
      const bufferFrom = getPhpObjectEntry(bufferValue, "from");
      if (isPhpCallable(bufferFrom)) {
        const encoded = bufferFrom.call(bufferValue, String(stringToEncode));
        if (typeof encoded === "object" && encoded !== null) {
          const encodedToString = getPhpObjectEntry(encoded, "toString");
          if (isPhpCallable(encodedToString)) {
            const base64Value = encodedToString.call(encoded, "base64");
            if (typeof base64Value === "string") {
              return base64Value;
            }
          }
        }
      }
    }
    const btoaValue = getPhpGlobalCallable("btoa");
    if (btoaValue) {
      const encoded = btoaValue(encodeUTF8string(String(stringToEncode)));
      if (typeof encoded === "string") {
        return encoded;
      }
    }
    const b64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
    let o1;
    let o2;
    let o3;
    let h1;
    let h2;
    let h3;
    let h4;
    let bits;
    let i = 0;
    let ac = 0;
    let enc = "";
    const tmpArr = [];
    if (!stringToEncode) {
      return stringToEncode;
    }
    stringToEncode = encodeUTF8string(stringToEncode);
    do {
      o1 = stringToEncode.charCodeAt(i++);
      o2 = stringToEncode.charCodeAt(i++);
      o3 = stringToEncode.charCodeAt(i++);
      bits = o1 << 16 | o2 << 8 | o3;
      h1 = bits >> 18 & 63;
      h2 = bits >> 12 & 63;
      h3 = bits >> 6 & 63;
      h4 = bits & 63;
      tmpArr[ac++] = b64.charAt(h1) + b64.charAt(h2) + b64.charAt(h3) + b64.charAt(h4);
    } while (i < stringToEncode.length);
    enc = tmpArr.join("");
    const r = stringToEncode.length % 3;
    return (r ? enc.slice(0, r - 3) : enc) + "===".slice(r || 3);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/url/rawurlencode.js
  function rawurlencode(str) {
    str = str + "";
    return encodeURIComponent(str).replace(/!/g, "%21").replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29").replace(/\*/g, "%2A");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/url/urlencode.js
  function urlencode(str) {
    str = str + "";
    return encodeURIComponent(str).replace(/!/g, "%21").replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29").replace(/\*/g, "%2A").replace(/~/g, "%7E").replace(/%20/g, "+");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/url/http_build_query.js
  function http_build_query(formdata, numericPrefix, argSeparator, encType) {
    let encodeFunc;
    switch (encType) {
      case "PHP_QUERY_RFC3986":
        encodeFunc = rawurlencode;
        break;
      case "PHP_QUERY_RFC1738":
      default:
        encodeFunc = urlencode;
        break;
    }
    const tmp = [];
    const _httpBuildQueryHelper = function(key2, val, separator2) {
      const nested = [];
      if (val === true) {
        val = "1";
      } else if (val === false) {
        val = "0";
      }
      if (val !== null) {
        if (typeof val === "object") {
          if (Array.isArray(val)) {
            for (let nestedIndex = 0; nestedIndex < val.length; nestedIndex += 1) {
              const nestedValue = val[nestedIndex];
              if (typeof nestedValue !== "undefined" && nestedValue !== null) {
                nested.push(_httpBuildQueryHelper(key2 + "[" + nestedIndex + "]", nestedValue, separator2));
              }
            }
          } else {
            for (const [nestedKey, nestedValue] of Object.entries(val)) {
              if (typeof nestedValue !== "undefined" && nestedValue !== null) {
                nested.push(_httpBuildQueryHelper(key2 + "[" + nestedKey + "]", nestedValue, separator2));
              }
            }
          }
          return nested.join(separator2);
        } else {
          return encodeFunc(key2) + "=" + encodeFunc(String(val));
        }
      } else {
        return "";
      }
    };
    const separator = argSeparator || "&";
    if (Array.isArray(formdata)) {
      for (let index = 0; index < formdata.length; index += 1) {
        const value = formdata[index];
        if (typeof value === "undefined") {
          continue;
        }
        let queryKey = String(index);
        if (numericPrefix) {
          queryKey = String(numericPrefix) + queryKey;
        }
        const query = _httpBuildQueryHelper(queryKey, value, separator);
        if (query !== "") {
          tmp.push(query);
        }
      }
    } else {
      for (const [key2, value] of Object.entries(formdata)) {
        if (typeof value === "undefined") {
          continue;
        }
        let queryKey = key2;
        if (numericPrefix && !Number.isNaN(Number(queryKey))) {
          queryKey = String(numericPrefix) + queryKey;
        }
        const query = _httpBuildQueryHelper(queryKey, value, separator);
        if (query !== "") {
          tmp.push(query);
        }
      }
    }
    return tmp.join(separator);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/url/parse_url.js
  function parse_url(str, component) {
    var _a;
    let query;
    const mode = ini_get("locutus.parse_url.mode") || "php";
    const key2 = [
      "source",
      "scheme",
      "authority",
      "userInfo",
      "user",
      "pass",
      "host",
      "port",
      "relative",
      "path",
      "directory",
      "file",
      "query",
      "fragment"
    ];
    const parser = {
      php: new RegExp([
        "(?:([^:\\/?#]+):)?",
        "(?:\\/\\/()(?:(?:()(?:([^:@\\/]*):?([^:@\\/]*))?@)?([^:\\/?#]*)(?::(\\d*))?))?",
        "()",
        "(?:(()(?:(?:[^?#\\/]*\\/)*)()(?:[^?#]*))(?:\\?([^#]*))?(?:#(.*))?)"
      ].join("")),
      strict: new RegExp([
        "(?:([^:\\/?#]+):)?",
        "(?:\\/\\/((?:(([^:@\\/]*):?([^:@\\/]*))?@)?([^:\\/?#]*)(?::(\\d*))?))?",
        "((((?:[^?#\\/]*\\/)*)([^?#]*))(?:\\?([^#]*))?(?:#(.*))?)"
      ].join("")),
      loose: new RegExp([
        "(?:(?![^:@]+:[^:@\\/]*@)([^:\\/?#.]+):)?",
        "(?:\\/\\/\\/?)?",
        "((?:(([^:@\\/]*):?([^:@\\/]*))?@)?([^:\\/?#]*)(?::(\\d*))?)",
        "(((\\/(?:[^?#](?![^?#\\/]*\\.[^?#\\/.]+(?:[?#]|$)))*\\/?)?([^?#\\/]*))",
        "(?:\\?([^#]*))?(?:#(.*))?)"
      ].join(""))
    };
    const parserMode = mode === "php" || mode === "strict" || mode === "loose" ? mode : "php";
    const selectedParser = parser[parserMode];
    const m = selectedParser.exec(str);
    const uri = {};
    if (!m) {
      return uri;
    }
    let i = 14;
    while (i--) {
      const keyName = key2[i];
      if (keyName && m[i]) {
        uri[keyName] = m[i];
      }
    }
    if (component) {
      return String((_a = uri[component.replace("PHP_URL_", "").toLowerCase()]) != null ? _a : "");
    }
    if (mode !== "php") {
      const name2 = ini_get("locutus.parse_url.queryKey") || "queryKey";
      const queryParser = /(?:^|&)([^&=]*)=?([^&]*)/g;
      const queryObj = {};
      uri[name2] = queryObj;
      const queryKeyName = key2[12];
      query = String((queryKeyName ? uri[queryKeyName] : "") || "");
      query.replace(queryParser, function($0, $1, $2) {
        if ($1) {
          queryObj[$1] = $2;
        }
        return $0;
      });
    }
    delete uri.source;
    return uri;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/url/rawurldecode.js
  function rawurldecode(str) {
    return decodeURIComponent((str + "").replace(/%(?![\da-f]{2})/gi, function() {
      return "%25";
    }));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/url/urldecode.js
  function urldecode(str) {
    return decodeURIComponent((str + "").replace(/%(?![\da-f]{2})/gi, function() {
      return "%25";
    }).replace(/\+/g, "%20"));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/boolval.js
  function boolval(mixedVar2) {
    if (mixedVar2 === false) {
      return false;
    }
    if (mixedVar2 === 0 || mixedVar2 === 0) {
      return false;
    }
    if (mixedVar2 === "" || mixedVar2 === "0") {
      return false;
    }
    if (Array.isArray(mixedVar2) && mixedVar2.length === 0) {
      return false;
    }
    if (mixedVar2 === null || mixedVar2 === void 0) {
      return false;
    }
    return true;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/floatval.js
  function floatval(mixedVar2) {
    return parseFloat(String(mixedVar2 != null ? mixedVar2 : "")) || 0;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/doubleval.js
  function doubleval(mixedVar2) {
    return floatval(mixedVar2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/empty.js
  function empty(mixedVar2) {
    const emptyValues = [void 0, null, false, 0, "", "0"];
    for (const emptyValue of emptyValues) {
      if (mixedVar2 === emptyValue) {
        return true;
      }
    }
    if (typeof mixedVar2 === "object" && mixedVar2 !== null) {
      return Object.keys(mixedVar2).length === 0;
    }
    return false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_float.js
  function is_float(mixedVar2) {
    return +mixedVar2 === mixedVar2 && (!isFinite(mixedVar2) || !!(mixedVar2 % 1));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/gettype.js
  function gettype(mixedVar2) {
    let s = typeof mixedVar2;
    let name2 = "";
    const _getFuncName = function(fn) {
      var _a;
      const funcNameMatch = /\W*function\s+([\w$]+)\s*\(/.exec(String(fn));
      if (!funcNameMatch) {
        return "(Anonymous)";
      }
      return (_a = funcNameMatch[1]) != null ? _a : "(Anonymous)";
    };
    if (s === "object") {
      if (typeof mixedVar2 === "object" && mixedVar2 !== null) {
        const objectLike = mixedVar2;
        const objectLength = getPhpObjectEntry(objectLike, "length");
        const objectSplice = getPhpObjectEntry(objectLike, "splice");
        if (typeof objectLength === "number" && !Object.prototype.propertyIsEnumerable.call(objectLike, "length") && typeof objectSplice === "function") {
          s = "array";
        } else {
          const constructorValue = getPhpObjectEntry(objectLike, "constructor");
          if (!constructorValue) {
            return s;
          }
          name2 = _getFuncName(constructorValue);
          if (name2 === "Date") {
            s = "date";
          } else if (name2 === "RegExp") {
            s = "regexp";
          } else if (name2 === "LOCUTUS_Resource") {
            s = "resource";
          }
        }
      } else {
        s = "null";
      }
    } else if (typeof mixedVar2 === "number") {
      s = is_float(mixedVar2) ? "double" : "integer";
    }
    return s;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/intval.js
  function intval(mixedVar2, base) {
    let tmp = 0;
    if (typeof mixedVar2 === "boolean") {
      return Number(mixedVar2);
    } else if (typeof mixedVar2 === "string") {
      if (base === 0) {
        const match = mixedVar2.match(/^\s*0(x?)/i);
        base = match ? match[1] ? 16 : 8 : 10;
      }
      tmp = Number.parseInt(mixedVar2, base || 10);
      return Number.isNaN(tmp) || !Number.isFinite(tmp) ? 0 : tmp;
    } else if (typeof mixedVar2 === "bigint") {
      return Number(mixedVar2);
    } else if (typeof mixedVar2 === "number" && Number.isFinite(mixedVar2)) {
      return mixedVar2 < 0 ? Math.ceil(mixedVar2) : Math.floor(mixedVar2);
    } else {
      return 0;
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_array.js
  var hasNumericLength = (value) => value !== null && typeof value === "object" && typeof getPhpObjectEntry(value, "length") === "number";
  function is_array(mixedVar2) {
    const _getFuncName = function(fn) {
      var _a;
      const name2 = /\W*function\s+([\w$]+)\s*\(/.exec(String(fn));
      if (!name2) {
        return "(Anonymous)";
      }
      return (_a = name2[1]) != null ? _a : "(Anonymous)";
    };
    const _isArray = function(mixedVar3) {
      if (!hasNumericLength(mixedVar3)) {
        return false;
      }
      const candidate = mixedVar3;
      const len = candidate.length;
      candidate[candidate.length] = "bogus";
      if (len !== candidate.length) {
        candidate.length -= 1;
        return true;
      }
      delete candidate[candidate.length];
      return false;
    };
    if (!mixedVar2 || typeof mixedVar2 !== "object") {
      return false;
    }
    const isArray = _isArray(mixedVar2);
    if (isArray) {
      return true;
    }
    const iniVal = ini_get("locutus.objectsAsArrays") || "on";
    if (iniVal === "on") {
      const asString = Object.prototype.toString.call(mixedVar2);
      const asFunc = _getFuncName(getPhpObjectEntry(mixedVar2, "constructor"));
      if (asString === "[object Object]" && asFunc === "Object") {
        return true;
      }
    }
    return false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_binary.js
  function is_binary(vr) {
    return typeof vr === "string";
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_bool.js
  function is_bool(mixedVar2) {
    return mixedVar2 === true || mixedVar2 === false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_buffer.js
  function is_buffer(vr) {
    return typeof vr === "string";
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_callable.js
  function is_callable(mixedVar, syntaxOnly, callableName) {
    const validJSFunctionNamePattern = /^[_$a-zA-Z\xA0-\uFFFF][_$a-zA-Z0-9\xA0-\uFFFF]*$/;
    let name = "";
    let obj = null;
    let method = "";
    let validFunctionName = false;
    const getFuncName = function(fn) {
      var _a;
      const funcNameMatch = /\W*function\s+([\w$]+)\s*\(/.exec(String(fn));
      if (!funcNameMatch) {
        return "(Anonymous)";
      }
      return (_a = funcNameMatch[1]) != null ? _a : "(Anonymous)";
    };
    if (mixedVar == null) {
      return false;
    }
    if (/(^class|\(this,)/.test(String(mixedVar))) {
      return false;
    }
    if (typeof mixedVar === "string") {
      obj = getPhpGlobalScope();
      method = mixedVar;
      name = mixedVar;
      validFunctionName = !!name.match(validJSFunctionNamePattern);
    } else if (typeof mixedVar === "function") {
      return true;
    } else if (Array.isArray(mixedVar) && mixedVar.length === 2 && mixedVar[0] !== null && typeof mixedVar[0] === "object" && typeof mixedVar[1] === "string") {
      const receiver = toPhpArrayObject(mixedVar[0]);
      obj = receiver;
      method = mixedVar[1];
      name = (typeof receiver.constructor === "function" ? getFuncName(receiver.constructor) : "(Anonymous)") + "::" + method;
    }
    const callableCandidate = obj ? getPhpObjectEntry(obj, method) : void 0;
    if (syntaxOnly || typeof callableCandidate === "function") {
      if (callableName) {
        setPhpGlobalEntry(callableName, name);
      }
      return true;
    }
    if (validFunctionName && typeof eval(method) === "function") {
      if (callableName) {
        setPhpGlobalEntry(callableName, name);
      }
      return true;
    }
    return false;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_double.js
  function is_double(mixedVar2) {
    return is_float(mixedVar2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_integer.js
  function is_integer(mixedVar2) {
    return is_int(mixedVar2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_long.js
  function is_long(mixedVar2) {
    return is_float(mixedVar2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_null.js
  function is_null(mixedVar2) {
    return mixedVar2 === null;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_numeric.js
  function is_numeric(mixedVar2) {
    const whitespace = [
      " ",
      "\n",
      "\r",
      "	",
      "\f",
      "\v",
      "\xA0",
      "\u2000",
      "\u2001",
      "\u2002",
      "\u2003",
      "\u2004",
      "\u2005",
      "\u2006",
      "\u2007",
      "\u2008",
      "\u2009",
      "\u200A",
      "\u200B",
      "\u2028",
      "\u2029",
      "\u3000"
    ].join("");
    if (typeof mixedVar2 === "number") {
      return !Number.isNaN(mixedVar2);
    }
    if (typeof mixedVar2 !== "string") {
      return false;
    }
    return mixedVar2 !== "" && whitespace.indexOf(mixedVar2.slice(-1)) === -1 && !Number.isNaN(Number(mixedVar2));
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_object.js
  function is_object(mixedVar2) {
    return isPhpAssocObject(mixedVar2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_real.js
  function is_real(mixedVar2) {
    return is_float(mixedVar2);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_string.js
  function is_string(mixedVar2) {
    return typeof mixedVar2 === "string";
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/is_unicode.js
  function is_unicode(vr) {
    if (typeof vr !== "string") {
      return false;
    }
    let arr;
    const highSurrogate = "[\uD800-\uDBFF]";
    const lowSurrogate = "[\uDC00-\uDFFF]";
    const highSurrogateBeforeAny = new RegExp(highSurrogate + "([\\s\\S])", "g");
    const lowSurrogateAfterAny = new RegExp("([\\s\\S])" + lowSurrogate, "g");
    const singleLowSurrogate = new RegExp("^" + lowSurrogate + "$");
    const singleHighSurrogate = new RegExp("^" + highSurrogate + "$");
    while ((arr = highSurrogateBeforeAny.exec(vr)) !== null) {
      if (!arr[1] || !singleLowSurrogate.test(arr[1])) {
        return false;
      }
    }
    while ((arr = lowSurrogateAfterAny.exec(vr)) !== null) {
      if (!arr[1] || !singleHighSurrogate.test(arr[1])) {
        return false;
      }
    }
    return true;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/isset.js
  function isset(...values) {
    if (values.length === 0) {
      throw new Error("Empty isset");
    }
    for (const value of values) {
      if (typeof value === "undefined" || value === null) {
        return false;
      }
    }
    return true;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/print_r.js
  function print_r(array, returnVal) {
    let output = "";
    const padChar = " ";
    const padVal = 4;
    const _repeatChar = function(len, padChar2) {
      let str = "";
      for (let i = 0; i < len; i++) {
        str += padChar2;
      }
      return str;
    };
    const _formatArray = function(obj2, curDepth, padVal2, padChar2) {
      if (curDepth > 0) {
        curDepth++;
      }
      const basePad = _repeatChar(padVal2 * curDepth, padChar2);
      const thickPad = _repeatChar(padVal2 * (curDepth + 1), padChar2);
      let str = "";
      if (typeof obj2 === "object" && obj2 !== null && obj2.constructor) {
        const objectValue = toPhpArrayObject(obj2);
        str += "Array\n" + basePad + "(\n";
        for (const key2 in objectValue) {
          const value = objectValue[key2];
          if (Array.isArray(value)) {
            str += thickPad;
            str += "[";
            str += key2;
            str += "] => ";
            str += _formatArray(value, curDepth + 1, padVal2, padChar2);
          } else {
            str += thickPad;
            str += "[";
            str += key2;
            str += "] => ";
            str += value;
            str += "\n";
          }
        }
        str += basePad + ")\n";
      } else if (obj2 === null || obj2 === void 0) {
        str = "";
      } else {
        str = String(obj2);
      }
      return str;
    };
    output = _formatArray(array, 0, padVal, padChar);
    if (returnVal !== true) {
      echo(output);
      return true;
    }
    return output;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/serialize.js
  function serialize(mixedValue) {
    let val = "";
    let okey;
    let ktype = "undefined";
    let vals = "";
    let count2 = 0;
    const _utf8Size = function(str) {
      return ~-encodeURI(str).split(/%..|./).length;
    };
    const _getType = function(inp) {
      var _a;
      let match;
      let cons = "";
      const types = ["boolean", "number", "string", "array"];
      const jsType = typeof inp;
      let type2 = jsType === "boolean" || jsType === "number" || jsType === "string" || jsType === "function" || jsType === "undefined" || jsType === "object" ? jsType : "undefined";
      if (type2 === "object" && !inp) {
        return "null";
      }
      if (type2 === "object" && typeof inp === "object" && inp !== null) {
        const constructorValue = getPhpObjectEntry(inp, "constructor");
        if (typeof constructorValue !== "function") {
          return "object";
        }
        cons = constructorValue.toString();
        match = cons.match(/(\w+)\(/);
        if (match) {
          cons = ((_a = match[1]) != null ? _a : "").toLowerCase();
        }
        for (const itemType of types) {
          if (cons === itemType) {
            type2 = itemType;
            break;
          }
        }
      }
      return type2;
    };
    const type = _getType(mixedValue);
    switch (type) {
      case "function":
        val = "";
        break;
      case "boolean":
        val = "b:" + (mixedValue ? "1" : "0");
        break;
      case "number": {
        const numericValue = Number(mixedValue);
        val = (Math.round(numericValue) === numericValue ? "i" : "d") + ":" + numericValue;
        break;
      }
      case "string": {
        const stringValue = String(mixedValue);
        val = "s:" + _utf8Size(stringValue) + ':"' + stringValue + '"';
        break;
      }
      case "array":
      case "object": {
        val = "a";
        const source = toPhpArrayObject(mixedValue);
        for (const [key2, entry] of Object.entries(source)) {
          ktype = _getType(entry);
          if (ktype === "function") {
            continue;
          }
          okey = key2.match(/^[0-9]+$/) ? parseInt(key2, 10) : key2;
          vals += serialize(okey) + serialize(entry);
          count2++;
        }
        val += ":" + count2 + ":{" + vals + "}";
        break;
      }
      case "undefined":
      default:
        val = "N";
        break;
    }
    if (type !== "object" && type !== "array") {
      val += ";";
    }
    return val;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/strval.js
  function strval(str) {
    let type = "";
    if (typeof str === "undefined") {
      throw new Error("strval() expects exactly 1 argument, 0 given");
    }
    if (str === null) {
      return "";
    }
    type = gettype(str);
    switch (type) {
      case "boolean":
        if (str === true) {
          return "1";
        }
        return "";
      case "array":
        return "Array";
      case "object":
        return "Object";
    }
    return String(str);
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/unserialize.js
  var DANGEROUS_UNSERIALIZE_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
  function setUnserializedProperty(target, key2, value) {
    if (DANGEROUS_UNSERIALIZE_KEYS.has(key2)) {
      Object.defineProperty(target, key2, {
        value,
        writable: true,
        enumerable: true,
        configurable: true
      });
      return;
    }
    target[key2] = value;
  }
  function initCache() {
    const store = [];
    const cacheBase = function cache2(value) {
      store.push(value[0]);
      return value;
    };
    const cache = Object.assign(cacheBase, {
      get: (index) => {
        if (index >= store.length) {
          throw new RangeError(`Can't resolve reference ${index + 1}`);
        }
        const cachedValue = store[index];
        if (typeof cachedValue === "undefined") {
          throw new RangeError(`Can't resolve reference ${index + 1}`);
        }
        return cachedValue;
      }
    });
    return cache;
  }
  function expectType(str, cache) {
    const types = /^(?:N(?=;)|[bidsSaOCrR](?=:)|[^:]+(?=:))/g;
    const type = (types.exec(str) || [])[0];
    if (!type) {
      throw new SyntaxError("Invalid input: " + str);
    }
    switch (type) {
      case "N":
        return cache([null, 2]);
      case "b":
        return cache(expectBool(str));
      case "i":
        return cache(expectInt(str));
      case "d":
        return cache(expectFloat(str));
      case "s":
        return cache(expectString(str));
      case "S":
        return cache(expectEscapedString(str));
      case "a":
        return expectArray(str, cache);
      case "O":
        return expectObject(str, cache);
      case "C":
        return expectClass(str, cache);
      case "r":
      case "R":
        return expectReference(str, cache);
      default:
        throw new SyntaxError(`Invalid or unsupported data type: ${type}`);
    }
  }
  function expectBool(str) {
    const reBool = /^b:([01]);/;
    const [match, boolMatch] = reBool.exec(str) || [];
    if (!match || !boolMatch) {
      throw new SyntaxError("Invalid bool value, expected 0 or 1");
    }
    return [boolMatch === "1", match.length];
  }
  function expectInt(str) {
    const reInt = /^i:([+-]?\d+);/;
    const [match, intMatch] = reInt.exec(str) || [];
    if (!match || !intMatch) {
      throw new SyntaxError("Expected an integer value");
    }
    return [parseInt(intMatch, 10), match.length];
  }
  function expectFloat(str) {
    const reFloat = /^d:(NAN|-?INF|(?:\d+\.\d*|\d*\.\d+|\d+)(?:[eE][+-]\d+)?);/;
    const [match, floatMatch] = reFloat.exec(str) || [];
    if (!match || !floatMatch) {
      throw new SyntaxError("Expected a float value");
    }
    let floatValue = 0;
    switch (floatMatch) {
      case "NAN":
        floatValue = Number.NaN;
        break;
      case "-INF":
        floatValue = Number.NEGATIVE_INFINITY;
        break;
      case "INF":
        floatValue = Number.POSITIVE_INFINITY;
        break;
      default:
        floatValue = parseFloat(floatMatch);
        break;
    }
    return [floatValue, match.length];
  }
  function readBytes(str, len, escapedString = false) {
    let bytes = 0;
    let out = "";
    let c = 0;
    const strLen = str.length;
    let wasHighSurrogate = false;
    let escapedChars = 0;
    while (bytes < len && c < strLen) {
      let chr2 = str.charAt(c);
      const code = chr2.charCodeAt(0);
      const isHighSurrogate = code >= 55296 && code <= 56319;
      const isLowSurrogate = code >= 56320 && code <= 57343;
      if (escapedString && chr2 === "\\") {
        chr2 = String.fromCharCode(parseInt(str.substr(c + 1, 2), 16));
        escapedChars++;
        c += 2;
      }
      c++;
      bytes += isHighSurrogate || isLowSurrogate && wasHighSurrogate ? (
        // if high surrogate, count 2 bytes, as expectation is to be followed by low surrogate
        // if low surrogate preceded by high surrogate, add 2 bytes
        2
      ) : code > 2047 ? (
        // otherwise low surrogate falls into this part
        3
      ) : code > 127 ? 2 : 1;
      bytes += wasHighSurrogate && !isLowSurrogate ? 1 : 0;
      out += chr2;
      wasHighSurrogate = isHighSurrogate;
    }
    return [out, bytes, escapedChars];
  }
  function expectString(str) {
    const reStrLength = /^s:(\d+):"/g;
    const [match, byteLenMatch] = reStrLength.exec(str) || [];
    if (!match || !byteLenMatch) {
      throw new SyntaxError("Expected a string value");
    }
    const len = parseInt(byteLenMatch, 10);
    str = str.substr(match.length);
    const [strMatch, bytes] = readBytes(str, len);
    if (bytes !== len) {
      throw new SyntaxError(`Expected string of ${len} bytes, but got ${bytes}`);
    }
    str = str.substr(strMatch.length);
    if (!str.startsWith('";')) {
      throw new SyntaxError('Expected ";');
    }
    return [strMatch, match.length + strMatch.length + 2];
  }
  function expectEscapedString(str) {
    const reStrLength = /^S:(\d+):"/g;
    const [match, strLenMatch] = reStrLength.exec(str) || [];
    if (!match || !strLenMatch) {
      throw new SyntaxError("Expected an escaped string value");
    }
    const len = parseInt(strLenMatch, 10);
    str = str.substr(match.length);
    const [strMatch, bytes, escapedChars] = readBytes(str, len, true);
    if (bytes !== len) {
      throw new SyntaxError(`Expected escaped string of ${len} bytes, but got ${bytes}`);
    }
    str = str.substr(strMatch.length + escapedChars * 2);
    if (!str.startsWith('";')) {
      throw new SyntaxError('Expected ";');
    }
    return [strMatch, match.length + strMatch.length + 2];
  }
  function expectKeyOrIndex(str) {
    try {
      return expectString(str);
    } catch (_err) {
    }
    try {
      return expectEscapedString(str);
    } catch (_err) {
    }
    try {
      return expectInt(str);
    } catch (_err) {
      throw new SyntaxError("Expected key or index");
    }
  }
  function expectObject(str, cache) {
    const reObjectLiteral = /^O:(\d+):"([^"]+)":(\d+):\{/;
    const [objectLiteralBeginMatch, , className, propCountMatch] = reObjectLiteral.exec(str) || [];
    if (!objectLiteralBeginMatch || !propCountMatch) {
      throw new SyntaxError("Invalid input");
    }
    if (className !== "stdClass") {
      throw new SyntaxError(`Unsupported object type: ${className}`);
    }
    let totalOffset = objectLiteralBeginMatch.length;
    const propCount = parseInt(propCountMatch, 10);
    const obj2 = {};
    cache([obj2]);
    str = str.substr(totalOffset);
    for (let i = 0; i < propCount; i++) {
      const prop = expectKeyOrIndex(str);
      str = str.substr(prop[1]);
      totalOffset += prop[1];
      const value = expectType(str, cache);
      str = str.substr(value[1]);
      totalOffset += value[1];
      setUnserializedProperty(obj2, String(prop[0]), value[0]);
    }
    if (str.charAt(0) !== "}") {
      throw new SyntaxError("Expected }");
    }
    return [obj2, totalOffset + 1];
  }
  function expectClass(_str, _cache) {
    throw new Error("Not yet implemented");
  }
  function expectReference(str, cache) {
    const reRef = /^[rR]:([1-9]\d*);/;
    const [match, refIndex] = reRef.exec(str) || [];
    if (!match || !refIndex) {
      throw new SyntaxError("Expected reference value");
    }
    return [cache.get(parseInt(refIndex, 10) - 1), match.length];
  }
  function expectArray(str, cache) {
    const reArrayLength = /^a:(\d+):{/;
    const [arrayLiteralBeginMatch, arrayLengthMatch] = reArrayLength.exec(str) || [];
    if (!arrayLiteralBeginMatch || !arrayLengthMatch) {
      throw new SyntaxError("Expected array length annotation");
    }
    str = str.substr(arrayLiteralBeginMatch.length);
    const array = expectArrayItems(str, parseInt(arrayLengthMatch, 10), cache);
    if (str.charAt(array[1]) !== "}") {
      throw new SyntaxError("Expected }");
    }
    return [array[0], arrayLiteralBeginMatch.length + array[1] + 1];
  }
  function expectArrayItems(str, expectedItems = 0, cache) {
    let key2;
    let item;
    let totalOffset = 0;
    let hasContinousIndexes = true;
    let lastIndex = -1;
    const items = {};
    cache([items]);
    for (let i = 0; i < expectedItems; i++) {
      key2 = expectKeyOrIndex(str);
      hasContinousIndexes = hasContinousIndexes && typeof key2[0] === "number" && key2[0] === lastIndex + 1;
      lastIndex = typeof key2[0] === "number" ? key2[0] : lastIndex;
      str = str.substr(key2[1]);
      totalOffset += key2[1];
      item = expectType(str, cache);
      str = str.substr(item[1]);
      totalOffset += item[1];
      setUnserializedProperty(items, String(key2[0]), item[0]);
    }
    if (hasContinousIndexes) {
      return [Object.values(items), totalOffset];
    }
    return [items, totalOffset];
  }
  function unserialize(str, errorMode = "log") {
    try {
      if (typeof str !== "string") {
        return false;
      }
      return expectType(str, initCache())[0];
    } catch (err) {
      if (errorMode === "throw") {
        throw err;
      } else if (errorMode === "log") {
        console.error(err);
      }
      return false;
    }
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/var_dump.js
  var visitedObjects = /* @__PURE__ */ new Map();
  var hasNodeName = (value) => {
    return typeof value === "object" && value !== null && "nodeName" in value;
  };
  var isLocutusResource = (value, getFuncName2) => {
    if (typeof value !== "object" || value === null || !("var_dump" in value) || !("constructor" in value)) {
      return false;
    }
    const maybeResource = value;
    const varDump = getPhpObjectEntry(maybeResource, "var_dump");
    const constructorValue = getPhpObjectEntry(maybeResource, "constructor");
    return typeof varDump === "function" && typeof constructorValue === "function" && getFuncName2(constructorValue) === "LOCUTUS_Resource";
  };
  function var_dump(...args) {
    let output = "";
    const padChar = " ";
    const padVal = 4;
    const _getFuncName = function(fn) {
      var _a;
      const name2 = /\W*function\s+([\w$]+)\s*\(/.exec(fn.toString());
      if (!name2) {
        return "(Anonymous)";
      }
      return (_a = name2[1]) != null ? _a : "(Anonymous)";
    };
    const _repeatChar = function(len, padCharacter) {
      let str = "";
      for (let i = 0; i < len; i++) {
        str += padCharacter;
      }
      return str;
    };
    const _getInnerVal = function(val, thickPad) {
      var _a;
      let ret = "";
      if (val === null) {
        ret = "NULL";
      } else if (typeof val === "boolean") {
        ret = "bool(" + val + ")";
      } else if (typeof val === "string") {
        ret = "string(" + val.length + ') "' + val + '"';
      } else if (typeof val === "number") {
        if (Number.isInteger(val)) {
          ret = "int(" + val + ")";
        } else {
          ret = "float(" + val + ")";
        }
      } else if (typeof val === "undefined") {
        ret = "undefined";
      } else if (typeof val === "function") {
        const funcLines = val.toString().split("\n");
        ret = "";
        for (let i = 0, fll = funcLines.length; i < fll; i++) {
          const line = (_a = funcLines[i]) != null ? _a : "";
          ret += (i !== 0 ? "\n" + thickPad : "") + line;
        }
      } else if (val instanceof Date) {
        ret = "Date(" + val + ")";
      } else if (val instanceof RegExp) {
        ret = "RegExp(" + val + ")";
      } else if (hasNodeName(val)) {
        switch (val.nodeType) {
          case 1:
            if (typeof val.namespaceURI === "undefined" || val.namespaceURI === "https://www.w3.org/1999/xhtml") {
              ret = 'HTMLElement("' + val.nodeName + '")';
            } else {
              ret = 'XML Element("' + val.nodeName + '")';
            }
            break;
          case 2:
            ret = "ATTRIBUTE_NODE(" + val.nodeName + ")";
            break;
          case 3:
            ret = "TEXT_NODE(" + val.nodeValue + ")";
            break;
          case 4:
            ret = "CDATA_SECTION_NODE(" + val.nodeValue + ")";
            break;
          case 5:
            ret = "ENTITY_REFERENCE_NODE";
            break;
          case 6:
            ret = "ENTITY_NODE";
            break;
          case 7:
            ret = "PROCESSING_INSTRUCTION_NODE(" + val.nodeName + ":" + val.nodeValue + ")";
            break;
          case 8:
            ret = "COMMENT_NODE(" + val.nodeValue + ")";
            break;
          case 9:
            ret = "DOCUMENT_NODE";
            break;
          case 10:
            ret = "DOCUMENT_TYPE_NODE";
            break;
          case 11:
            ret = "DOCUMENT_FRAGMENT_NODE";
            break;
          case 12:
            ret = "NOTATION_NODE";
            break;
        }
      }
      return ret;
    };
    const _formatArray = function(obj2, curDepth, padVal2, padChar2, visitedObjectMap) {
      if (curDepth > 0) {
        curDepth++;
      }
      const basePad = _repeatChar(padVal2 * (curDepth - 1), padChar2);
      const thickPad = _repeatChar(padVal2 * (curDepth + 1), padChar2);
      let str = "";
      let val = "";
      if (typeof obj2 === "object" && obj2 !== null) {
        if (visitedObjectMap.has(obj2)) {
          return "Circular Reference Detected\n";
        } else {
          visitedObjectMap.set(obj2, true);
        }
        if (isLocutusResource(obj2, _getFuncName)) {
          return obj2.var_dump();
        }
        let lgth = 0;
        const objRecord = toPhpArrayObject(obj2);
        for (const someProp in objRecord) {
          if (Object.hasOwn(objRecord, someProp)) {
            lgth++;
          }
        }
        str += "array(" + lgth + ") {\n";
        for (const key2 in objRecord) {
          if (!Object.hasOwn(objRecord, key2)) {
            continue;
          }
          const objVal = objRecord[key2];
          if (typeof objVal === "object" && objVal !== null && !(objVal instanceof Date) && !(objVal instanceof RegExp) && !hasNodeName(objVal)) {
            str += thickPad;
            str += "[";
            str += key2;
            str += "] =>\n";
            str += thickPad;
            str += _formatArray(objVal, curDepth + 1, padVal2, padChar2, visitedObjectMap);
          } else {
            val = _getInnerVal(objVal, thickPad);
            str += thickPad;
            str += "[";
            str += key2;
            str += "] =>\n";
            str += thickPad;
            str += val;
            str += "\n";
          }
        }
        str += basePad + "}\n";
      } else {
        str = _getInnerVal(obj2, thickPad);
      }
      return str;
    };
    output = _formatArray(args[0], 0, padVal, padChar, visitedObjects);
    for (let i = 1; i < args.length; i++) {
      output += "\n" + _formatArray(args[i], 0, padVal, padChar, visitedObjects);
    }
    echo(output);
    return output;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/var/var_export.js
  function var_export(mixedExpression, boolReturn, idtLevel = 2) {
    let retstr = "";
    let iret = "";
    let value = "";
    let cnt = 0;
    const x = [];
    let innerIndent = "";
    let outerIndent = "";
    const getFuncName2 = function(fn) {
      var _a;
      const name2 = /\W*function\s+([\w$]+)\s*\(/.exec(fn.toString());
      if (!name2) {
        return "(Anonymous)";
      }
      return (_a = name2[1]) != null ? _a : "(Anonymous)";
    };
    const _isNormalInteger = function(input) {
      const number = Math.floor(Number(input));
      return number !== Infinity && String(number) === input && number >= 0;
    };
    const _makeIndent = function(indentLevel) {
      return new Array(Math.max(indentLevel, 0) + 1).join(" ");
    };
    const __getType = function(inp) {
      var _a;
      let i = 0;
      let match = null;
      let cons = "";
      const types = ["boolean", "number", "string", "array"];
      const jsType = typeof inp;
      let type2 = jsType === "boolean" || jsType === "number" || jsType === "string" || jsType === "function" || jsType === "undefined" || jsType === "object" ? jsType : null;
      if (type2 === "object" && typeof inp === "object" && inp !== null) {
        const constructorValue = getPhpObjectEntry(inp, "constructor");
        if (typeof constructorValue === "function" && getFuncName2(constructorValue) === "LOCUTUS_Resource") {
          return "resource";
        }
      }
      if (type2 === "function") {
        return "function";
      }
      if (type2 === "object" && !inp) {
        return "null";
      }
      if (type2 === "object" && typeof inp === "object" && inp !== null) {
        const constructorValue = getPhpObjectEntry(inp, "constructor");
        if (typeof constructorValue !== "function") {
          return "object";
        }
        cons = constructorValue.toString();
        match = cons.match(/(\w+)\(/);
        if (match) {
          cons = ((_a = match[1]) != null ? _a : "").toLowerCase();
        }
        for (i = 0; i < types.length; i++) {
          const knownType = types[i];
          if (knownType && cons === knownType) {
            type2 = knownType;
            break;
          }
        }
      }
      return type2;
    };
    const type = __getType(mixedExpression);
    if (type === null) {
      retstr = "NULL";
    } else if (type === "array" || type === "object") {
      const source = toPhpArrayObject(mixedExpression);
      outerIndent = _makeIndent(idtLevel - 2);
      innerIndent = _makeIndent(idtLevel);
      for (const [key2, entry] of Object.entries(source)) {
        value = " ";
        const subtype = __getType(entry);
        if (subtype === "array" || subtype === "object" || subtype === "function") {
          value = " \n";
        }
        value += String(var_export(entry, true, idtLevel + 2));
        const mappedKey = _isNormalInteger(key2) ? key2 : `'${key2}'`;
        x[cnt++] = innerIndent + mappedKey + " =>" + value;
      }
      if (x.length > 0) {
        iret = x.join(",\n") + ",\n";
      }
      retstr = outerIndent + "array (\n" + iret + outerIndent + ")";
    } else if (type === "function") {
      outerIndent = _makeIndent(idtLevel - 2);
      retstr = outerIndent + "\\Closure::__set_state(array(\n" + outerIndent + "))";
    } else if (type === "resource") {
      retstr = "NULL";
    } else {
      if (typeof mixedExpression === "string") {
        retstr = "'" + mixedExpression.replace(/([\\'])/g, "\\$1").replace(/\0/g, "\\0") + "'";
      } else if (mixedExpression === null) {
        retstr = null;
      } else if (typeof mixedExpression === "number") {
        retstr = Number(mixedExpression);
      } else if (typeof mixedExpression === "boolean") {
        retstr = Boolean(mixedExpression);
      } else {
        retstr = String(mixedExpression);
      }
    }
    if (!boolReturn) {
      echo(retstr);
      return null;
    }
    return retstr;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/xdiff/xdiff_string_diff.js
  function xdiff_string_diff(oldData, newData, contextLines, _minimal) {
    var _a, _b, _c, _d, _e, _f, _g2;
    let i = 0;
    let j = 0;
    let k = 0;
    let oriHunkStart = 0;
    let newHunkStart = 0;
    let oriHunkEnd = 0;
    let newHunkEnd = 0;
    let oriHunkLineNo = 0;
    let newHunkLineNo = 0;
    let oriHunkSize = 0;
    let newHunkSize = 0;
    const MAX_CONTEXT_LINES = Number.POSITIVE_INFINITY;
    const MIN_CONTEXT_LINES = 0;
    const DEFAULT_CONTEXT_LINES = 3;
    const HEADER_PREFIX = "@@ ";
    const HEADER_SUFFIX = " @@";
    const ORIGINAL_INDICATOR = "-";
    const NEW_INDICATOR = "+";
    const RANGE_SEPARATOR = ",";
    const CONTEXT_INDICATOR = " ";
    const DELETION_INDICATOR = "-";
    const ADDITION_INDICATOR = "+";
    let oriLines = [];
    let newLines = [];
    const NEW_LINE = "\n";
    const _trim = function(text) {
      if (typeof text !== "string") {
        throw new Error("String parameter required");
      }
      return text.replace(/(^\s*)|(\s*$)/g, "");
    };
    const _verifyType = function(type, ...values) {
      const argsLen = values.length;
      const basicTypes = ["number", "boolean", "string", "function", "object", "undefined"];
      let basicType;
      let i2 = 0;
      let j2 = 0;
      const typeOfType = typeof type;
      if (typeOfType !== "string" && typeOfType !== "function") {
        throw new Error("Bad type parameter");
      }
      if (argsLen < 1) {
        throw new Error("Too few arguments");
      }
      if (typeof type === "string") {
        const typeString = _trim(type);
        if (typeString === "") {
          throw new Error("Bad type parameter");
        }
        for (j2 = 0; j2 < basicTypes.length; j2++) {
          basicType = basicTypes[j2];
          if (basicType === typeString) {
            for (i2 = 0; i2 < argsLen; i2++) {
              if (typeof values[i2] !== typeString) {
                throw new Error("Bad type");
              }
            }
            return;
          }
        }
        throw new Error("Bad type parameter");
      }
      for (i2 = 0; i2 < argsLen; i2++) {
        if (!(values[i2] instanceof type)) {
          throw new Error("Bad type");
        }
      }
    };
    const _hasValue = function(array, value) {
      let i2 = 0;
      if (!Array.isArray(array)) {
        throw new Error("Array parameter required");
      }
      for (i2 = 0; i2 < array.length; i2++) {
        if (array[i2] === value) {
          return true;
        }
      }
      return false;
    };
    const _areTypeOf = function(type, ...values) {
      const argsLen = values.length;
      const basicTypes = ["number", "boolean", "string", "function", "object", "undefined"];
      let basicType;
      let i2 = 0;
      let j2 = 0;
      const typeOfType = typeof type;
      if (typeOfType !== "string" && typeOfType !== "function") {
        throw new Error("Bad type parameter");
      }
      if (argsLen < 1) {
        throw new Error("Too few arguments");
      }
      if (typeof type === "string") {
        const typeString = _trim(type);
        if (typeString === "") {
          return false;
        }
        for (j2 = 0; j2 < basicTypes.length; j2++) {
          basicType = basicTypes[j2];
          if (basicType === typeString) {
            for (i2 = 0; i2 < argsLen; i2++) {
              if (typeof values[i2] !== typeString) {
                return false;
              }
            }
            return true;
          }
        }
        throw new Error("Bad type parameter");
      }
      for (i2 = 0; i2 < argsLen; i2++) {
        if (!(values[i2] instanceof type)) {
          return false;
        }
      }
      return true;
    };
    const _getInitializedArray = function(arraySize, initValue) {
      const array = [];
      let i2 = 0;
      _verifyType("number", arraySize);
      for (i2 = 0; i2 < arraySize; i2++) {
        array.push(initValue);
      }
      return array;
    };
    const _splitIntoLines = function(text) {
      _verifyType("string", text);
      if (text === "") {
        return [];
      }
      return text.split("\n");
    };
    const _isEmptyArray = function(obj2) {
      return Array.isArray(obj2) && obj2.length === 0;
    };
    const _findLongestCommonSequence = function(seq1, seq2, seq1IsInLcs, seq2IsInLcs) {
      if (!_areTypeOf(Array, seq1, seq2)) {
        throw new Error("Array parameters are required");
      }
      if (_isEmptyArray(seq1) || _isEmptyArray(seq2)) {
        return [];
      }
      const lcsLens = function(xs, ys) {
        var _a2, _b2, _c2;
        let i2 = 0;
        let j2 = 0;
        let prev2 = [];
        const curr = _getInitializedArray(ys.length + 1, 0);
        for (i2 = 0; i2 < xs.length; i2++) {
          prev2 = curr.slice(0);
          for (j2 = 0; j2 < ys.length; j2++) {
            if (xs[i2] === ys[j2]) {
              curr[j2 + 1] = ((_a2 = prev2[j2]) != null ? _a2 : 0) + 1;
            } else {
              curr[j2 + 1] = Math.max((_b2 = curr[j2]) != null ? _b2 : 0, (_c2 = prev2[j2 + 1]) != null ? _c2 : 0);
            }
          }
        }
        return curr;
      };
      const _findLcs = function(xs, xidx, xIsIn, ys) {
        var _a2, _b2, _c2, _d2;
        const nx = xs.length;
        const ny = ys.length;
        if (nx === 0) {
          return [];
        }
        if (nx === 1) {
          const first = xs[0];
          if (first !== void 0 && _hasValue(ys, first)) {
            xIsIn[xidx] = true;
            return [first];
          }
          return [];
        }
        const i2 = Math.floor(nx / 2);
        const xb = xs.slice(0, i2);
        const xe = xs.slice(i2);
        const llB = lcsLens(xb, ys);
        const llE = lcsLens(xe.slice(0).reverse(), ys.slice(0).reverse());
        let pivot = 0;
        let max2 = 0;
        let j2 = 0;
        for (j2 = 0; j2 <= ny; j2++) {
          if (((_a2 = llB[j2]) != null ? _a2 : 0) + ((_b2 = llE[ny - j2]) != null ? _b2 : 0) > max2) {
            pivot = j2;
            max2 = ((_c2 = llB[j2]) != null ? _c2 : 0) + ((_d2 = llE[ny - j2]) != null ? _d2 : 0);
          }
        }
        const yb = ys.slice(0, pivot);
        const ye = ys.slice(pivot);
        return _findLcs(xb, xidx, xIsIn, yb).concat(_findLcs(xe, xidx + i2, xIsIn, ye));
      };
      _findLcs(seq1, 0, seq1IsInLcs, seq2);
      return _findLcs(seq2, 0, seq2IsInLcs, seq1);
    };
    const oldText = oldData;
    const newText = newData;
    if (oldText === newText) {
      return "";
    }
    let context = DEFAULT_CONTEXT_LINES;
    if (typeof contextLines === "number" && contextLines <= MAX_CONTEXT_LINES && contextLines >= MIN_CONTEXT_LINES) {
      context = contextLines;
    }
    oriLines = _splitIntoLines(oldText);
    newLines = _splitIntoLines(newText);
    const oriLen = oriLines.length;
    const newLen = newLines.length;
    const oriIsInLcs = _getInitializedArray(oriLen, false);
    const newIsInLcs = _getInitializedArray(newLen, false);
    const lcsLen = _findLongestCommonSequence(oriLines, newLines, oriIsInLcs, newIsInLcs).length;
    let unidiff = "";
    if (lcsLen === 0) {
      unidiff = [
        HEADER_PREFIX,
        ORIGINAL_INDICATOR,
        oriLen > 0 ? "1" : "0",
        RANGE_SEPARATOR,
        oriLen,
        " ",
        NEW_INDICATOR,
        newLen > 0 ? "1" : "0",
        RANGE_SEPARATOR,
        newLen,
        HEADER_SUFFIX
      ].join("");
      for (i = 0; i < oriLen; i++) {
        unidiff += NEW_LINE + DELETION_INDICATOR + ((_a = oriLines[i]) != null ? _a : "");
      }
      for (j = 0; j < newLen; j++) {
        unidiff += NEW_LINE + ADDITION_INDICATOR + ((_b = newLines[j]) != null ? _b : "");
      }
      return unidiff;
    }
    let leadingContext = [];
    let trailingContext = [];
    let actualLeadingContext = [];
    let actualTrailingContext = [];
    const regularizeLeadingContext = function(contextBuffer) {
      if (contextBuffer.length === 0 || context === 0) {
        return [];
      }
      const contextStartPos = Math.max(contextBuffer.length - context, 0);
      return contextBuffer.slice(contextStartPos);
    };
    const regularizeTrailingContext = function(contextBuffer) {
      if (contextBuffer.length === 0 || context === 0) {
        return [];
      }
      return contextBuffer.slice(0, Math.min(context, contextBuffer.length));
    };
    while (i < oriLen && oriIsInLcs[i] === true && newIsInLcs[i] === true) {
      leadingContext.push((_c = oriLines[i]) != null ? _c : "");
      i++;
    }
    j = i;
    k = i;
    oriHunkStart = i;
    newHunkStart = j;
    oriHunkEnd = i;
    newHunkEnd = j;
    while (i < oriLen || j < newLen) {
      while (i < oriLen && oriIsInLcs[i] === false) {
        i++;
      }
      oriHunkEnd = i;
      while (j < newLen && newIsInLcs[j] === false) {
        j++;
      }
      newHunkEnd = j;
      trailingContext = [];
      while (i < oriLen && oriIsInLcs[i] === true && j < newLen && newIsInLcs[j] === true) {
        trailingContext.push((_d = oriLines[i]) != null ? _d : "");
        k++;
        i++;
        j++;
      }
      if (k >= lcsLen || // No more in longest common lines
      trailingContext.length >= 2 * context) {
        if (trailingContext.length < 2 * context) {
          trailingContext = [];
          i = oriLen;
          j = newLen;
          oriHunkEnd = oriLen;
          newHunkEnd = newLen;
        }
        actualLeadingContext = regularizeLeadingContext(leadingContext);
        actualTrailingContext = regularizeTrailingContext(trailingContext);
        oriHunkStart -= actualLeadingContext.length;
        newHunkStart -= actualLeadingContext.length;
        oriHunkEnd += actualTrailingContext.length;
        newHunkEnd += actualTrailingContext.length;
        oriHunkLineNo = oriHunkStart + 1;
        newHunkLineNo = newHunkStart + 1;
        oriHunkSize = oriHunkEnd - oriHunkStart;
        newHunkSize = newHunkEnd - newHunkStart;
        unidiff += [
          HEADER_PREFIX,
          ORIGINAL_INDICATOR,
          oriHunkLineNo,
          RANGE_SEPARATOR,
          oriHunkSize,
          " ",
          NEW_INDICATOR,
          newHunkLineNo,
          RANGE_SEPARATOR,
          newHunkSize,
          HEADER_SUFFIX,
          NEW_LINE
        ].join("");
        while (oriHunkStart < oriHunkEnd || newHunkStart < newHunkEnd) {
          if (oriHunkStart < oriHunkEnd && oriIsInLcs[oriHunkStart] === true && newIsInLcs[newHunkStart] === true) {
            unidiff += CONTEXT_INDICATOR + ((_e = oriLines[oriHunkStart]) != null ? _e : "") + NEW_LINE;
            oriHunkStart++;
            newHunkStart++;
          } else if (oriHunkStart < oriHunkEnd && oriIsInLcs[oriHunkStart] === false) {
            unidiff += DELETION_INDICATOR + ((_f = oriLines[oriHunkStart]) != null ? _f : "") + NEW_LINE;
            oriHunkStart++;
          } else if (newHunkStart < newHunkEnd && newIsInLcs[newHunkStart] === false) {
            unidiff += ADDITION_INDICATOR + ((_g2 = newLines[newHunkStart]) != null ? _g2 : "") + NEW_LINE;
            newHunkStart++;
          }
        }
        oriHunkStart = i;
        newHunkStart = j;
        leadingContext = trailingContext;
      }
    }
    if (unidiff.length > 0 && unidiff.charAt(unidiff.length) === NEW_LINE) {
      unidiff = unidiff.slice(0, -1);
    }
    return unidiff;
  }

  // ../../workspace/dwf-libs-study/package/esm/php/xdiff/xdiff_string_patch.js
  function xdiff_string_patch(originalStr, patch, flags2, errorObj) {
    var _a, _b, _c, _d, _e, _f, _g2, _h, _i, _j, _k, _l;
    const isRecord2 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
    const _getNativeFlags = function(regex) {
      const extended = getPhpObjectEntry(regex, "extended") === true;
      const sticky = getPhpObjectEntry(regex, "sticky") === true;
      return [
        regex.global ? "g" : "",
        regex.ignoreCase ? "i" : "",
        regex.multiline ? "m" : "",
        extended ? "x" : "",
        sticky ? "y" : ""
      ].join("");
    };
    const getXRegExpMeta = (regex) => {
      const xregexpValue = getPhpObjectEntry(regex, "_xregexp");
      if (!isRecord2(xregexpValue)) {
        return void 0;
      }
      const sourceValue = getPhpObjectEntry(xregexpValue, "source");
      if (typeof sourceValue !== "string") {
        return void 0;
      }
      const captureNamesValue = getPhpObjectEntry(xregexpValue, "captureNames");
      let captureNames;
      if (captureNamesValue === null) {
        captureNames = null;
      } else if (Array.isArray(captureNamesValue) && captureNamesValue.every((captureName) => typeof captureName === "string")) {
        captureNames = captureNamesValue;
      }
      if (captureNames === void 0) {
        return { source: sourceValue };
      }
      return {
        source: sourceValue,
        captureNames
      };
    };
    const _cbSplit = function(input, sep) {
      if (!(sep instanceof RegExp)) {
        return input.split(sep);
      }
      const str = String(input);
      const output = [];
      let lastLastIndex = 0;
      let match = null;
      let lastLength = 0;
      const limit = Infinity;
      const x = getXRegExpMeta(sep);
      const s = new RegExp(sep.source, _getNativeFlags(sep) + "g");
      if (x) {
        setPhpObjectEntry(s, "_xregexp", {
          source: x.source,
          captureNames: x.captureNames ? x.captureNames.slice(0) : null
        });
      }
      while (match = s.exec(str)) {
        if (s.lastIndex > lastLastIndex) {
          output.push(str.slice(lastLastIndex, match.index));
          if (match.length > 1 && match.index < str.length) {
            const captures = match.slice(1).filter((capture) => capture !== void 0);
            Array.prototype.push.apply(output, captures);
          }
          lastLength = match[0].length;
          lastLastIndex = s.lastIndex;
          if (output.length >= limit) {
            break;
          }
        }
        if (s.lastIndex === match.index) {
          s.lastIndex++;
        }
      }
      if (lastLastIndex === str.length) {
        if (!s.test("") || lastLength) {
          output.push("");
        }
      } else {
        output.push(str.slice(lastLastIndex));
      }
      return output.length > limit ? output.slice(0, limit) : output;
    };
    if (!patch) {
      return false;
    }
    let i = 0;
    let ll = 0;
    let ranges = null;
    let lastLinePos = 0;
    let firstChar = "";
    const rangeExp = /^@@\s+-(\d+),(\d+)\s+\+(\d+),(\d+)\s+@@$/;
    const lineBreaks = /\r?\n/;
    const lines = _cbSplit(patch.replace(/(\r?\n)+$/, ""), lineBreaks);
    const origLines = _cbSplit(originalStr, lineBreaks);
    const newStrArr = [];
    let linePos = 0;
    const errors = "";
    let optTemp = 0;
    const OPTS = {
      // Unsure of actual PHP values, so better to rely on string
      XDIFF_PATCH_NORMAL: 1,
      XDIFF_PATCH_REVERSE: 2,
      XDIFF_PATCH_IGNORESPACE: 4
    };
    if (!flags2) {
      flags2 = "XDIFF_PATCH_NORMAL";
    }
    if (typeof flags2 !== "number") {
      const flagList = Array.isArray(flags2) ? flags2 : [flags2];
      const isPatchOption = (value) => value in OPTS;
      for (i = 0; i < flagList.length; i++) {
        const currentFlag = flagList[i];
        if (!currentFlag) {
          continue;
        }
        if (isPatchOption(currentFlag)) {
          optTemp = optTemp | OPTS[currentFlag];
        }
      }
      flags2 = optTemp;
    }
    if (flags2 & OPTS.XDIFF_PATCH_NORMAL) {
      for (i = 0, ll = lines.length; i < ll; i++) {
        const line = (_a = lines[i]) != null ? _a : "";
        ranges = line.match(rangeExp);
        if (ranges == null ? void 0 : ranges[1]) {
          lastLinePos = linePos;
          linePos = Number(ranges[1]) - 1;
          while (lastLinePos < linePos) {
            newStrArr.push((_b = origLines[lastLinePos++]) != null ? _b : "");
          }
          while (lines[++i] !== void 0 && rangeExp.exec((_c = lines[i]) != null ? _c : "") === null) {
            const patchedLine = (_d = lines[i]) != null ? _d : "";
            firstChar = patchedLine.charAt(0);
            switch (firstChar) {
              case "-":
                ++linePos;
                break;
              case "+":
                newStrArr.push(patchedLine.slice(1));
                break;
              case " ":
                newStrArr.push((_e = origLines[linePos++]) != null ? _e : "");
                break;
              default:
                throw new Error("Unrecognized initial character in unidiff line");
            }
          }
          if (lines[i]) {
            i--;
          }
        }
      }
      while (linePos > 0 && linePos < origLines.length) {
        newStrArr.push((_f = origLines[linePos++]) != null ? _f : "");
      }
    } else if (flags2 & OPTS.XDIFF_PATCH_REVERSE) {
      for (i = 0, ll = lines.length; i < ll; i++) {
        const line = (_g2 = lines[i]) != null ? _g2 : "";
        ranges = line.match(rangeExp);
        if (ranges == null ? void 0 : ranges[3]) {
          lastLinePos = linePos;
          linePos = Number(ranges[3]) - 1;
          while (lastLinePos < linePos) {
            newStrArr.push((_h = origLines[lastLinePos++]) != null ? _h : "");
          }
          while (lines[++i] !== void 0 && rangeExp.exec((_i = lines[i]) != null ? _i : "") === null) {
            const patchedLine = (_j = lines[i]) != null ? _j : "";
            firstChar = patchedLine.charAt(0);
            switch (firstChar) {
              case "-":
                newStrArr.push(patchedLine.slice(1));
                break;
              case "+":
                ++linePos;
                break;
              case " ":
                newStrArr.push((_k = origLines[linePos++]) != null ? _k : "");
                break;
              default:
                throw new Error("Unrecognized initial character in unidiff line");
            }
          }
          if (lines[i]) {
            i--;
          }
        }
      }
      while (linePos > 0 && linePos < origLines.length) {
        newStrArr.push((_l = origLines[linePos++]) != null ? _l : "");
      }
    }
    if (errorObj) {
      errorObj.value = errors;
    }
    return newStrArr.join("\n");
  }

  // ../../workspace/dwf-libs-study/package/esm/php/xml/utf8_decode.js
  function utf8_decode(strData) {
    const tmpArr = [];
    let i = 0;
    let c1 = 0;
    let seqlen = 0;
    const source = String(strData);
    while (i < source.length) {
      c1 = source.charCodeAt(i) & 255;
      seqlen = 0;
      if (c1 <= 191) {
        c1 = c1 & 127;
        seqlen = 1;
      } else if (c1 <= 223) {
        c1 = c1 & 31;
        seqlen = 2;
      } else if (c1 <= 239) {
        c1 = c1 & 15;
        seqlen = 3;
      } else {
        c1 = c1 & 7;
        seqlen = 4;
      }
      for (let ai = 1; ai < seqlen; ++ai) {
        c1 = c1 << 6 | source.charCodeAt(ai + i) & 63;
      }
      if (seqlen === 4) {
        c1 -= 65536;
        tmpArr.push(String.fromCharCode(55296 | c1 >> 10 & 1023));
        tmpArr.push(String.fromCharCode(56320 | c1 & 1023));
      } else {
        tmpArr.push(String.fromCharCode(c1));
      }
      i += seqlen;
    }
    return tmpArr.join("");
  }

  // entry.mjs
  var _locutus = {
    "array_change_key_case": array_change_key_case,
    "array_chunk": array_chunk,
    "array_column": array_column,
    "array_combine": array_combine,
    "array_count_values": array_count_values,
    "array_diff": array_diff,
    "array_diff_assoc": array_diff_assoc,
    "array_diff_key": array_diff_key,
    "array_diff_uassoc": array_diff_uassoc,
    "array_diff_ukey": array_diff_ukey,
    "array_fill": array_fill,
    "array_fill_keys": array_fill_keys,
    "array_filter": array_filter,
    "array_flip": array_flip,
    "array_intersect": array_intersect,
    "array_intersect_assoc": array_intersect_assoc,
    "array_intersect_key": array_intersect_key,
    "array_intersect_uassoc": array_intersect_uassoc,
    "array_intersect_ukey": array_intersect_ukey,
    "array_is_list": array_is_list,
    "array_key_exists": array_key_exists,
    "array_key_first": array_key_first,
    "array_key_last": array_key_last,
    "array_keys": array_keys,
    "array_map": array_map,
    "array_merge": array_merge,
    "array_merge_recursive": array_merge_recursive,
    "array_multisort": array_multisort,
    "array_pad": array_pad,
    "array_pop": array_pop,
    "array_product": array_product,
    "array_push": array_push,
    "array_rand": array_rand,
    "array_reduce": array_reduce,
    "array_replace": array_replace,
    "array_replace_recursive": array_replace_recursive,
    "array_reverse": array_reverse,
    "array_search": array_search,
    "array_shift": array_shift,
    "array_slice": array_slice,
    "array_splice": array_splice,
    "array_sum": array_sum,
    "array_udiff": array_udiff,
    "array_udiff_assoc": array_udiff_assoc,
    "array_udiff_uassoc": array_udiff_uassoc,
    "array_uintersect": array_uintersect,
    "array_uintersect_uassoc": array_uintersect_uassoc,
    "array_unique": array_unique,
    "array_unshift": array_unshift,
    "array_values": array_values,
    "array_walk": array_walk,
    "array_walk_recursive": array_walk_recursive,
    "arsort": arsort,
    "asort": asort,
    "count": count,
    "current": current,
    "each": each,
    "end": end,
    "in_array": in_array,
    "key": key,
    "krsort": krsort,
    "ksort": ksort,
    "natcasesort": natcasesort,
    "natsort": natsort,
    "next": next,
    "pos": pos,
    "prev": prev,
    "range": range,
    "reset": reset,
    "rsort": rsort,
    "shuffle": shuffle,
    "sizeof": sizeof,
    "sort": sort,
    "uasort": uasort,
    "uksort": uksort,
    "usort": usort,
    "bcadd": bcadd,
    "bccomp": bccomp,
    "bcdiv": bcdiv,
    "bcmul": bcmul,
    "bcround": bcround,
    "bcscale": bcscale,
    "bcsub": bcsub,
    "ctype_alnum": ctype_alnum,
    "ctype_alpha": ctype_alpha,
    "ctype_cntrl": ctype_cntrl,
    "ctype_digit": ctype_digit,
    "ctype_graph": ctype_graph,
    "ctype_lower": ctype_lower,
    "ctype_print": ctype_print,
    "ctype_punct": ctype_punct,
    "ctype_space": ctype_space,
    "ctype_upper": ctype_upper,
    "ctype_xdigit": ctype_xdigit,
    "checkdate": checkdate,
    "date": date,
    "date_parse": date_parse,
    "getdate": getdate,
    "gettimeofday": gettimeofday,
    "gmdate": gmdate,
    "gmmktime": gmmktime,
    "gmstrftime": gmstrftime,
    "idate": idate,
    "microtime": microtime,
    "mktime": mktime,
    "strftime": strftime,
    "strptime": strptime,
    "strtotime": strtotime,
    "time": time,
    "escapeshellarg": escapeshellarg,
    "basename": basename,
    "dirname": dirname,
    "file_exists": file_exists,
    "file_get_contents": file_get_contents,
    "pathinfo": pathinfo,
    "realpath": realpath,
    "call_user_func": call_user_func,
    "call_user_func_array": call_user_func_array,
    "function_exists": function_exists,
    "get_defined_functions": get_defined_functions,
    "i18n_loc_get_default": i18n_loc_get_default,
    "i18n_loc_set_default": i18n_loc_set_default,
    "assert_options": assert_options,
    "getenv": getenv,
    "ini_get": ini_get,
    "ini_set": ini_set,
    "set_time_limit": set_time_limit,
    "version_compare": version_compare,
    "json_decode": json_decode,
    "json_encode": json_encode,
    "json_last_error": json_last_error,
    "abs": abs,
    "acos": acos,
    "acosh": acosh,
    "asin": asin,
    "asinh": asinh,
    "atan": atan,
    "atan2": atan2,
    "atanh": atanh,
    "base_convert": base_convert,
    "bindec": bindec,
    "ceil": ceil,
    "cos": cos,
    "cosh": cosh,
    "decbin": decbin,
    "dechex": dechex,
    "decoct": decoct,
    "deg2rad": deg2rad,
    "exp": exp,
    "expm1": expm1,
    "floor": floor,
    "fmod": fmod,
    "getrandmax": getrandmax,
    "hexdec": hexdec,
    "hypot": hypot,
    "is_finite": is_finite,
    "is_infinite": is_infinite,
    "is_nan": is_nan,
    "lcg_value": lcg_value,
    "log": log,
    "log10": log10,
    "log1p": log1p,
    "max": max,
    "min": min,
    "mt_getrandmax": mt_getrandmax,
    "mt_rand": mt_rand,
    "octdec": octdec,
    "pi": pi,
    "pow": pow,
    "rad2deg": rad2deg,
    "rand": rand,
    "round": round,
    "sin": sin,
    "sinh": sinh,
    "sqrt": sqrt,
    "tan": tan,
    "tanh": tanh,
    "pack": pack,
    "uniqid": uniqid,
    "unpack": unpack,
    "gopher_parsedir": gopher_parsedir,
    "inet_ntop": inet_ntop,
    "inet_pton": inet_pton,
    "ip2long": ip2long,
    "long2ip": long2ip,
    "setcookie": setcookie,
    "setrawcookie": setrawcookie,
    "preg_match": preg_match,
    "preg_quote": preg_quote,
    "preg_replace": preg_replace,
    "sql_regcase": sql_regcase,
    "addcslashes": addcslashes,
    "addslashes": addslashes,
    "bin2hex": bin2hex,
    "chop": chop,
    "chr": chr,
    "chunk_split": chunk_split,
    "convert_cyr_string": convert_cyr_string,
    "convert_uuencode": convert_uuencode,
    "count_chars": count_chars,
    "crc32": crc32,
    "echo": echo,
    "explode": explode,
    "get_html_translation_table": get_html_translation_table,
    "hex2bin": hex2bin,
    "html_entity_decode": html_entity_decode,
    "htmlentities": htmlentities,
    "htmlspecialchars": htmlspecialchars,
    "htmlspecialchars_decode": htmlspecialchars_decode,
    "implode": implode,
    "join": join,
    "lcfirst": lcfirst,
    "levenshtein": levenshtein,
    "localeconv": localeconv,
    "ltrim": ltrim,
    "md5": md5,
    "md5_file": md5_file,
    "metaphone": metaphone,
    "money_format": money_format,
    "nl2br": nl2br,
    "nl_langinfo": nl_langinfo,
    "number_format": number_format,
    "ord": ord,
    "parse_str": parse_str,
    "printf": printf,
    "quoted_printable_decode": quoted_printable_decode,
    "quoted_printable_encode": quoted_printable_encode,
    "quotemeta": quotemeta,
    "rtrim": rtrim,
    "setlocale": setlocale,
    "sha1": sha1,
    "sha1_file": sha1_file,
    "similar_text": similar_text,
    "soundex": soundex,
    "split": split,
    "sprintf": sprintf,
    "sscanf": sscanf,
    "str_getcsv": str_getcsv,
    "str_ireplace": str_ireplace,
    "str_pad": str_pad,
    "str_repeat": str_repeat,
    "str_replace": str_replace,
    "str_rot13": str_rot13,
    "str_shuffle": str_shuffle,
    "str_split": str_split,
    "str_word_count": str_word_count,
    "strcasecmp": strcasecmp,
    "strchr": strchr,
    "strcmp": strcmp,
    "strcoll": strcoll,
    "strcspn": strcspn,
    "strip_tags": strip_tags,
    "stripos": stripos,
    "stripslashes": stripslashes,
    "stristr": stristr,
    "strlen": strlen,
    "strnatcasecmp": strnatcasecmp,
    "strnatcmp": strnatcmp,
    "strncasecmp": strncasecmp,
    "strncmp": strncmp,
    "strpbrk": strpbrk,
    "strpos": strpos,
    "strrchr": strrchr,
    "strrev": strrev,
    "strripos": strripos,
    "strrpos": strrpos,
    "strspn": strspn,
    "strstr": strstr,
    "strtok": strtok,
    "strtolower": strtolower,
    "strtoupper": strtoupper,
    "strtr": strtr,
    "substr": substr,
    "substr_compare": substr_compare,
    "substr_count": substr_count,
    "substr_replace": substr_replace,
    "trim": trim,
    "ucfirst": ucfirst,
    "ucwords": ucwords,
    "vprintf": vprintf,
    "vsprintf": vsprintf,
    "wordwrap": wordwrap,
    "base64_decode": base64_decode,
    "base64_encode": base64_encode,
    "http_build_query": http_build_query,
    "parse_url": parse_url,
    "rawurldecode": rawurldecode,
    "rawurlencode": rawurlencode,
    "urldecode": urldecode,
    "urlencode": urlencode,
    "boolval": boolval,
    "doubleval": doubleval,
    "empty": empty,
    "floatval": floatval,
    "gettype": gettype,
    "intval": intval,
    "is_array": is_array,
    "is_binary": is_binary,
    "is_bool": is_bool,
    "is_buffer": is_buffer,
    "is_callable": is_callable,
    "is_double": is_double,
    "is_float": is_float,
    "is_int": is_int,
    "is_integer": is_integer,
    "is_long": is_long,
    "is_null": is_null,
    "is_numeric": is_numeric,
    "is_object": is_object,
    "is_real": is_real,
    "is_scalar": is_scalar,
    "is_string": is_string,
    "is_unicode": is_unicode,
    "isset": isset,
    "print_r": print_r,
    "serialize": serialize,
    "strval": strval,
    "unserialize": unserialize,
    "var_dump": var_dump,
    "var_export": var_export,
    "xdiff_string_diff": xdiff_string_diff,
    "xdiff_string_patch": xdiff_string_patch,
    "utf8_decode": utf8_decode,
    "utf8_encode": utf8_encode
  };
  var _g = typeof window !== "undefined" ? window : globalThis;
  for (const _k in _locutus) {
    if (Object.prototype.hasOwnProperty.call(_locutus, _k)) {
      _g[_k] = _locutus[_k];
    }
  }
})();
