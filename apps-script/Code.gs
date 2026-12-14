function doGet(e) {
  var properties = PropertiesService.getScriptProperties();
  var stored = properties.getProperty("queueState");
  var response = {
    ok: true,
    state: stored ? JSON.parse(stored) : null,
    updatedAt: Number(properties.getProperty("updatedAt") || 0)
  };
  var callback = e && e.parameter ? String(e.parameter.callback || "") : "";

  if (!/^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
    return ContentService.createTextOutput("Invalid callback")
      .setMimeType(ContentService.MimeType.TEXT);
  }

  return ContentService.createTextOutput(callback + "(" + JSON.stringify(response) + ");")
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function doPost(e) {
  try {
    var payload = e && e.parameter ? e.parameter.payload : "";
    var state = normalizeState_(JSON.parse(payload || ""));
    var encoded = JSON.stringify(state);
    if (encoded.length > 8000) throw new Error("Queue data is too large");

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      PropertiesService.getScriptProperties().setProperties({
        queueState: encoded,
        updatedAt: String(Date.now())
      });
    } finally {
      lock.releaseLock();
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      ok: false,
      error: String(error && error.message ? error.message : error)
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function normalizeState_(input) {
  if (!input || typeof input !== "object") throw new Error("Invalid queue state");
  var modes = ["kids", "adults", "seniors"];
  var queues = {};
  modes.forEach(function (mode) {
    var values = input.queues && input.queues[mode];
    if (!Array.isArray(values)) throw new Error("Invalid token queue");
    queues[mode] = Array.from(new Set(values.filter(function (number) {
      return Number.isInteger(number) && number >= 1 && number <= 50;
    })));
  });

  var calls = Array.isArray(input.calls) ? input.calls.slice(0, 60) : [];
  calls = calls.filter(function (call) {
    return call && modes.indexOf(call.mode) !== -1 &&
      Number.isInteger(call.number) && call.number >= 1 && call.number <= 50 &&
      typeof call.calledAt === "string" && !isNaN(Date.parse(call.calledAt));
  }).map(function (call) {
    return {
      mode: call.mode,
      number: call.number,
      calledAt: new Date(call.calledAt).toISOString()
    };
  });

  return {
    queues: queues,
    calls: calls,
    served: Number.isInteger(input.served) && input.served >= 0
      ? Math.min(input.served, 1000000)
      : 0,
    eventName: typeof input.eventName === "string"
      ? input.eventName.slice(0, 48)
      : "Mehndi Night Desk",
    subtitle: typeof input.subtitle === "string"
      ? input.subtitle.slice(0, 72)
      : "Saturday, 13 December · Live floor display",
    showWaiting: input.showWaiting !== false
  };
}
