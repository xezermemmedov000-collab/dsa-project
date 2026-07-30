from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('main.urls')),
]

# Serve media files locally in development (static() is a no-op when DEBUG=False
# or MEDIA_URL points to an external host like S3, so this is safe in production too).
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
