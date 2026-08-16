const CLEANUP_SCRIPT = `(function () {
  var prefixes = ["bis_", "__processed_"];
  var names = ["cz-shortcut-listen", "data-new-gr-c-s-check-loaded", "data-gr-ext-installed", "data-lt-installed"];
  function injected(name) {
    if (!name) return false;
    if (names.indexOf(name) !== -1) return true;
    for (var index = 0; index < prefixes.length; index += 1) {
      if (name.indexOf(prefixes[index]) === 0) return true;
    }
    return false;
  }
  function strip(element) {
    var attributes = element.attributes;
    for (var index = attributes.length - 1; index >= 0; index -= 1) {
      if (injected(attributes[index].name)) element.removeAttribute(attributes[index].name);
    }
  }
  var observer = new MutationObserver(function (records) {
    for (var index = 0; index < records.length; index += 1) {
      var record = records[index];
      if (record.type === "attributes" && injected(record.attributeName)) {
        record.target.removeAttribute(record.attributeName);
      } else if (record.type === "childList") {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          strip(node);
          node.querySelectorAll("*").forEach(strip);
        });
      }
    }
  });
  observer.observe(document.documentElement, { attributes: true, childList: true, subtree: true });
  window.addEventListener("load", function () {
    window.setTimeout(function () {
      observer.disconnect();
    }, 2000);
  });
})();`;

/**
 * Removes attributes that browser extensions (Bitdefender, Grammarly, ColorZilla…)
 * inject into the server-rendered markup, which otherwise break React hydration.
 */
export function ExtensionAttributeCleanup() {
  return <script dangerouslySetInnerHTML={{ __html: CLEANUP_SCRIPT }} />;
}
