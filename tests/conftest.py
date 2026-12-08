"""Configuración común de los tests: nunca enviar trazas reales a Langfuse."""

import os

# Se setean antes de importar src: load_dotenv no pisa variables que ya existen
os.environ["LANGFUSE_TRACING_ENABLED"] = "false"
os.environ["LANGFUSE_PUBLIC_KEY"] = ""
os.environ["LANGFUSE_SECRET_KEY"] = ""
