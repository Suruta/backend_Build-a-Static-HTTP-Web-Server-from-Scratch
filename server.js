const net = require('net');
const fs = require('fs');
const path = require('path');

const DOC_ROOT = './htdocs';

const mimeTypes = {
	'.html': 'text/html',
	'.htm': 'text/html',
	'.css': 'text/css',
	'.js': 'application/javascript',
	'.json': 'application/json',
	'.png': 'image/png',
	'.jpg': 'image/jpg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.svg': 'image/svg+xml',
	'.ico': 'image/x-icon',
	'.txt': 'text/plain',
	'.pdf': 'application/pdj',
	'.zip': 'application/zip'
};

function getMimeType(filePath) {
	const ext = path.extname(filePath).toLowerCase();
	return mimeTypes[ext] || 'application/octet-stream';
}

function send404(socket) {
	const body = `
		<html>
			<body>
				<h1>404 Not Found</h1>
			</body>
		</html>
	`;
	// console.log('HTTP/1.1 404 Not Found\r\n');
	// console.log('Content-Type: text /html\r\n');
	// console.log(`Content-Length: ${Buffer.byteLength(body)}\r\n`);

	socket.write('HTTP/1.1 404 Not Found\r\n');
	socket.write('Content-Type: text /html\r\n');
	socket.write(`Content-Length: ${Buffer.byteLength(body)}\r\n`);
	socket.write('\r\n');
	socket.write(body);
	socket.end();
}

const server = net.createServer((socket) => {
	console.log('Client connected');

	socket.on('data', (data) => {
		// console.log('Received:', data.toString()); // raw data

		const req = data.toString();
		const lines = req.split('\r\n');

		const [method, reqPath, ver] = lines[0].split(' ');

		const headers = {};
		let i = 1;
		while (i < lines.length && lines[i] != '') {
			const colIdx = lines[i].indexOf(':');

			if (colIdx > -1) {
				const key = lines[i].substring(0, colIdx).trim().toLowerCase();
				const val = lines[i].substring(colIdx + 1).trim().toLowerCase();
				headers[key] = val;
			}
			i++;
		}

		console.log(`Method: ${method}`);
		console.log(`Path: ${reqPath}`);
		console.log(`Version: ${ver}`);
		console.log(`Headers: ${headers}`);

		const filePath = path.join(DOC_ROOT, reqPath);
		const resolvedPath = path.resolve(filePath);

		// const fullPath = path.resolve(DOC_ROOT, reqPath);
		// if (!fullPath.startsWith(path.resolve(DOC_ROOT))) {
		// 	send404(socket);
		// 	return;
		// }

		fs.readFile(resolvedPath, (err, data) => {
			if (err) {
				send404(socket);
				return;
			}
			const contentType = getMimeType(filePath);

			socket.write('HTTP/1.1 200 OK\r\n');
			socket.write(`Content-Type: ${contentType}\r\n`);
			socket.write(`Content-Length: ${data.length}\r\n`);
			socket.write('\r\n');
			socket.write(data);
			socket.end();
		});
	});

	socket.on('close', () => {
		console.log('Client disconnected');
	});
});

const PORT = process.env.PORT || 8001;
server.listen(PORT, () => {
	console.log(`Server listening on port ${PORT}`);
});



















