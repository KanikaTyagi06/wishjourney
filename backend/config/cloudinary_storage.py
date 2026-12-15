import os
import uuid

import cloudinary
import cloudinary.uploader
from django.core.files.storage import Storage


class CloudinaryStorage(Storage):
    def _save(self, name, content):
        # A short random name stays within the database's 100 character limit.
        folder = os.path.dirname(name).replace("\\", "/")
        content.seek(0)
        result = cloudinary.uploader.upload(
            content.read(), public_id=f"{folder}/{uuid.uuid4().hex}"
        )
        return f"{result['public_id']}.{result['format']}"

    def url(self, name):
        public_id, extension = os.path.splitext(name)
        return cloudinary.CloudinaryImage(public_id).build_url(
            format=extension.lstrip("."), secure=True
        )

    def exists(self, name):
        return False  # every upload gets a new random name

    def delete(self, name):
        cloudinary.uploader.destroy(os.path.splitext(name)[0])