#implement Hoapital Management System (HMS) 

import secrets

from django.conf import settings
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed


class HospitalAPIKeyAuthentication(BaseAuthentication):

    def authenticate(self, request):

        api_key = request.headers.get("X-HOSPITAL-API-KEY")

        if not api_key:
            return None

        expected_key = getattr(
            settings,
            "HOSPITAL_API_KEY",
            ""
        )

        if not expected_key:
            raise AuthenticationFailed(
                "Hospital API integration is not configured."
            )

        if not secrets.compare_digest(
            api_key,
            expected_key
        ):
            raise AuthenticationFailed(
                "Invalid Hospital API key."
            )

        return (None, None)