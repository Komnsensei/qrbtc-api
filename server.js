require("dotenv").config();

var express = require("express");
var path = require("path");
var fs = require("fs");

var app = express();
var PORT = process.env.PORT || 3000;

// Parse JSON and URL-encoded request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount top-level api/ handlers
var apiDir = path.join(__dirname, "api");
var entries = fs.readdirSync(apiDir);

for (var i = 0; i < entries.length; i++) {
  var entry = entries[i];
  var fullPath = path.join(apiDir, entry);
  var stat = fs.statSync(fullPath);

  if (stat.isFile() && entry.endsWith(".js")) {
    var routeName = entry.slice(0, -3); // strip .js
    var handler = require(fullPath);
    app.all("/api/" + routeName, handler);
    console.log("Mounted /api/" + routeName);
  } else if (stat.isDirectory()) {
    // Mount nested handlers, e.g. api/key/create.js -> /api/key/create
    var subEntries = fs.readdirSync(fullPath);
    for (var j = 0; j < subEntries.length; j++) {
      var subEntry = subEntries[j];
      if (subEntry.endsWith(".js")) {
        var subRouteName = subEntry.slice(0, -3);
        var subHandler = require(path.join(fullPath, subEntry));
        app.all("/api/" + entry + "/" + subRouteName, subHandler);
        console.log("Mounted /api/" + entry + "/" + subRouteName);
      }
    }
  }
}

app.listen(PORT, function () {
  console.log("qrbtc-api server listening on port " + PORT);
});
