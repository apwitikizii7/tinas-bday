const http = require("node:http");
const path = require("node:path");
const { createReadStream, promises: fs } = require("node:fs");

const publicDirectory = path.resolve(__dirname, "public");
const contentTypes = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".jpg": "image/jpeg",
    ".js": "text/javascript; charset=utf-8",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg"
};
const port = Number(process.env.PORT || 4173);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid port number.");
}

const server = http.createServer(async (request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD" });
        response.end("Method not allowed");
        return;
    }

    let pathname;
    try {
        pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
        response.writeHead(400);
        response.end("Bad request");
        return;
    }

    const requestedPath = pathname === "/" ? "index.html" : pathname.slice(1);
    const filePath = path.resolve(publicDirectory, requestedPath);
    const relativePath = path.relative(publicDirectory, filePath);
    if (relativePath === ".." || relativePath.startsWith(`..${path.sep}`) || path.isAbsolute(relativePath)) {
        response.writeHead(403);
        response.end("Forbidden");
        return;
    }

    let fileStats;
    try {
        fileStats = await fs.stat(filePath);
    } catch (error) {
        if (error.code === "ENOENT" || error.code === "ENOTDIR") {
            response.writeHead(404);
            response.end("Not found");
            return;
        }
        console.error(`Unable to read ${filePath}:`, error);
        response.writeHead(500);
        response.end("Internal server error");
        return;
    }

    if (!fileStats.isFile()) {
        response.writeHead(404);
        response.end("Not found");
        return;
    }

    const headers = {
        "Accept-Ranges": "bytes",
        "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream"
    };
    let statusCode = 200;
    let start = 0;
    let end = fileStats.size - 1;
    const rangeHeader = request.headers.range;

    if (rangeHeader) {
        const range = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
        if (!range) {
            response.writeHead(416, { "Content-Range": `bytes */${fileStats.size}` });
            response.end();
            return;
        }

        if (range[1] === "") {
            const suffixLength = Number(range[2]);
            if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
                response.writeHead(416, { "Content-Range": `bytes */${fileStats.size}` });
                response.end();
                return;
            }
            start = Math.max(0, fileStats.size - suffixLength);
        } else {
            start = Number(range[1]);
            end = range[2] === "" ? end : Number(range[2]);
        }

        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= fileStats.size || end < start) {
            response.writeHead(416, { "Content-Range": `bytes */${fileStats.size}` });
            response.end();
            return;
        }

        end = Math.min(end, fileStats.size - 1);
        statusCode = 206;
        headers["Content-Range"] = `bytes ${start}-${end}/${fileStats.size}`;
    }

    headers["Content-Length"] = end - start + 1;
    response.writeHead(statusCode, headers);

    if (request.method === "HEAD") {
        response.end();
        return;
    }

    const fileStream = createReadStream(filePath, { start, end });
    fileStream.on("error", (error) => {
        console.error(`Unable to stream ${filePath}:`, error);
        if (!response.headersSent) {
            response.writeHead(500);
        }
        response.end();
    });
    fileStream.pipe(response);
});

server.listen(port, "127.0.0.1", () => {
    console.log(`Birthday site available at http://127.0.0.1:${port}`);
});