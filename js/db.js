/* LightBoat storage — native IndexedDB, no dependencies.
 * All data stays on the device. Two stores:
 *   questions: keyPath "id"   (wrong questions + review schedule)
 *   words:     keyPath "word" (collected vocabulary)
 * Falls back to localStorage if IndexedDB is unavailable (very old browsers).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.LightBoatDB = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DB_NAME = 'lightboat';
  var DB_VERSION = 1;

  function idbAvailable() {
    try { return typeof indexedDB !== 'undefined'; } catch (e) { return false; }
  }

  // ---- localStorage fallback (same API surface, smaller) -----------------
  function lsStore(prefix) {
    function key(id) { return prefix + ':' + id; }
    return {
      all: function () {
        var out = [];
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && k.indexOf(prefix + ':') === 0) {
            try { out.push(JSON.parse(localStorage.getItem(k))); } catch (e) { /* skip bad rows */ }
          }
        }
        return Promise.resolve(out);
      },
      put: function (v) { localStorage.setItem(key(v.id || v.word), JSON.stringify(v)); return Promise.resolve(); },
      del: function (id) { localStorage.removeItem(key(id)); return Promise.resolve(); },
      clear: function () {
        var drop = [];
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && k.indexOf(prefix + ':') === 0) drop.push(k);
        }
        drop.forEach(function (k) { localStorage.removeItem(k); });
        return Promise.resolve();
      }
    };
  }

  // ---- IndexedDB implementation ------------------------------------------
  function openDB() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains('questions')) db.createObjectStore('questions', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('words')) db.createObjectStore('words', { keyPath: 'word' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function tx(db, store, mode, fn) {
    return new Promise(function (resolve, reject) {
      var t = db.transaction(store, mode);
      var s = t.objectStore(store);
      var out;
      try { out = fn(s); } catch (e) { reject(e); return; }
      t.oncomplete = function () { resolve(out && out.result !== undefined ? out.result : out); };
      t.onerror = function () { reject(t.error); };
    });
  }

  function idbStore(storeName) {
    return {
      all: function () {
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            var req = db.transaction(storeName, 'readonly').objectStore(storeName).getAll();
            req.onsuccess = function () { resolve(req.result || []); };
            req.onerror = function () { reject(req.error); };
          });
        });
      },
      put: function (v) {
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            var req = db.transaction(storeName, 'readwrite').objectStore(storeName).put(v);
            req.onsuccess = function () { resolve(); };
            req.onerror = function () { reject(req.error); };
          });
        });
      },
      del: function (id) {
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            var req = db.transaction(storeName, 'readwrite').objectStore(storeName).delete(id);
            req.onsuccess = function () { resolve(); };
            req.onerror = function () { reject(req.error); };
          });
        });
      },
      clear: function () {
        return openDB().then(function (db) {
          return new Promise(function (resolve, reject) {
            var req = db.transaction(storeName, 'readwrite').objectStore(storeName).clear();
            req.onsuccess = function () { resolve(); };
            req.onerror = function () { reject(req.error); };
          });
        });
      }
    };
  }

  function makeStore(name, prefix) {
    return idbAvailable() ? idbStore(name) : lsStore(prefix);
  }

  return {
    questions: function () { return makeStore('questions', 'lb-q'); },
    words: function () { return makeStore('words', 'lb-w'); },
    idbAvailable: idbAvailable,
    newId: function () {
      return 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }
  };
});
