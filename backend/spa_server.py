from http.server import SimpleHTTPRequestHandler, HTTPServer
import os

class SPARequestHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        # Serve index.html for all non-file requests to support SPA routing
        path = self.translate_path(self.path)
        if not os.path.exists(path) or os.path.isdir(path):
            self.path = '/index.html'
        super().do_GET()

if __name__ == '__main__':
    # Serve the frontend dist directory
    # Assumes frontend is built to a folder named 'dist' inside frontend or copied here
    # For dev setup, we might use Vite's dev server mainly, but this is for reference 163
    # If this is intended to serve the BUILT frontend:
    web_dir = os.path.join(os.path.dirname(__file__), '../frontend/dist')
    if os.path.exists(web_dir):
        os.chdir(web_dir)
        server_address = ('', 8080)
        print(f"Serving SPA on port 8080 from {web_dir}")
        httpd = HTTPServer(server_address, SPARequestHandler)
        httpd.serve_forever()
    else:
        print("Frontend dist not found. Run 'npm run build' in frontend directory first.")
