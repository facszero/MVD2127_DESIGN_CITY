"""Servidor del visor limitado a dist/ y a la máquina local. Ctrl+C termina la sesión."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import webbrowser
if __name__=='__main__':
    carpeta=Path(__file__).resolve().parent/'dist'
    handler=partial(SimpleHTTPRequestHandler,directory=str(carpeta))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
        url='http://127.0.0.1:'+str(server.server_port)+'/'
        print(url,flush=True)
        webbrowser.open(url)
        try: server.serve_forever()
        except KeyboardInterrupt: pass
