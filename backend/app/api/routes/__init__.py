import importlib

from fastapi import APIRouter

api_router = APIRouter()

EXT_NAMES = [
    "account_security",
    "app",
    "auth",
    "book",
    "book_annotation",
    "book_collection",
    "chat",
    "chat_conversation",
    "database",
    "data_property",
    "data_source",
    "data_view",
    "edge",
    "file_meta",
    "file_upload",
    "llm",
    "llm_provider",
    "note",
    "note_share",
    "note_version",
    "provider",
    "provider_credential",
    "provider_default_model",
    "provider_model",
    "system",
    "system_setting",
    "tenant",
    "tts",
    "user",
    "user_book",
    "workspace",
    "workspace_book",
    "workspace_book_collection",
    "workspace_llm",
    "workspace_member",
]
EXT_MODULES = [f"{__name__}.{name}" for name in EXT_NAMES]

# Auto import all routers
# for module_info in pkgutil.iter_modules(__path__):
#    module_name = f"{__name__}.{module_info.name}"
for module_name in EXT_MODULES:
    module = importlib.import_module(module_name)

    if hasattr(module, "router"):
        api_router.include_router(module.router)
