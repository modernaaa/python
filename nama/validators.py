# validators.py
from django.core.exceptions import ValidationError
from django.utils.translation import gettext as _
from django.contrib.auth.password_validation import CommonPasswordValidator, NumericPasswordValidator

class CustomCommonPasswordValidator(CommonPasswordValidator):
    def validate(self, password, user=None):
        try:
            super().validate(password, user)
        except ValidationError:
            raise ValidationError(_('این رمز عبور بسیار رایج است. لطفاً رمز عبور دیگری انتخاب کنید.'))

class CustomNumericPasswordValidator(NumericPasswordValidator):
    def validate(self, password, user=None):
        # Check if the password is numeric
        if password.isdigit():
            # Raise a custom validation error
            raise ValidationError(_('رمز عبور نمی‌تواند فقط عدد باشد. لطفاً رمز عبور دیگری انتخاب کنید.'))