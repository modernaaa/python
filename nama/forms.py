from django import forms
# from .models import Meep,Profile,Comment,Reply
from django.contrib.auth.forms import UserCreationForm
from .models import CustomUser
from django.core.exceptions import ValidationError
from django.utils.translation import gettext as _
from .validators import CustomCommonPasswordValidator, CustomNumericPasswordValidator
import re
from django.contrib.auth.forms import PasswordResetForm as DefaultPasswordResetForm
from django.contrib.auth.forms import SetPasswordForm
from django.contrib.auth import get_user_model
from .models import Comic, Comment, Reply


class SignUpForm(UserCreationForm):
    # email = forms.EmailField(
    #     label="",
    #     widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'ایمیل'}),
    #     required=True,
    #     error_messages={'invalid': 'ایمیل صحیح نیست.'}
    # )
    # name = forms.CharField(
    #     label="",
    #     max_length=100,
    #     widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'نام'}),
    #     error_messages={'required': 'لطفاً نام خود را وارد کنید.'}
    # )

    class Meta:
        model = CustomUser
        fields = ('username', 'password1', 'password2')

    def __init__(self, *args, **kwargs):
        super(SignUpForm, self).__init__(*args, **kwargs)

        for field in ['username', 'password1', 'password2']:
            self.fields[field].widget.attrs.update({
                'class': 'form-control',
                'placeholder': '',
            })
            self.fields[field].label = ''
            self.fields[field].help_text = ''
        
        self.fields['username'].widget.attrs['placeholder'] = 'نام کاربری'
        self.fields['password1'].widget.attrs['placeholder'] = 'رمز عبور'
        self.fields['password2'].widget.attrs['placeholder'] = 'تکرار رمز عبور'

        self.fields['username'].error_messages.update({
            'required': 'نام کاربری الزامی است.',
            'unique': 'این نام موجود است',
            'max_length': 'نام کاربری نمی‌تواند بیشتر از 150 کاراکتر باشد.',
        })

        self.fields['password1'].error_messages.update({
            'required': 'رمز عبور الزامی است.',
            'too_short': 'رمز عبور باید حداقل 8 کاراکتر باشد.',
        })

        self.fields['password2'].error_messages.update({
            'required': 'تکرار رمز عبور الزامی است.',
        })



    def clean_password1(self):
            password1 = self.cleaned_data.get('password1')

            # Check for minimum length
            if len(password1) < 8:
                raise forms.ValidationError(self.fields['password1'].error_messages['too_short'])

            # Validate for common passwords and numeric passwords
            try:
                CustomCommonPasswordValidator().validate(password1)
                CustomNumericPasswordValidator().validate(password1)
            except ValidationError as e:
                # Clean the error message: remove brackets and unwanted characters including zero-width non-joiners
                error_message = str(e)
                error_message = re.sub(r'[\[\]\'\"\\]', '', error_message)  # Remove brackets and quotes
                error_message = error_message.replace('u200c', '').replace('u200b', '')  # Remove zero-width characters
                raise forms.ValidationError(error_message.strip())  # Use the cleaned error message

            return password1

    def clean_password2(self):
        password1 = self.cleaned_data.get('password1')
        password2 = self.cleaned_data.get('password2')

        if self.errors.get('password1'):
            raise forms.ValidationError(
                self.fields['password2'].error_messages.get('password_mismatch', 
                '')
            )
             
        if password1 != password2:
            raise forms.ValidationError(
                self.fields['password2'].error_messages.get('password_mismatch', 
                'رمز عبور و تکرار آن مطابقت ندارند.')
            )
        
        return password2








class PasswordResetForm(DefaultPasswordResetForm):
    User = get_user_model()

    # Remove the email field and add phone_number
    phone_number = forms.CharField(
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'شماره تلفن خود را وارد کنید'  # Placeholder in Persian
        }),
        label=''
    )

    def clean_phone_number(self):
        phone_number = self.cleaned_data.get('phone_number')
        if phone_number:
            if not CustomUser.objects.filter(phone_number=phone_number).exists():
                raise forms.ValidationError("کاربری با این شماره تلفن وجود ندارد.")
        return phone_number






class CustomSetPasswordForm(SetPasswordForm):
    def __init__(self, *args, **kwargs):
        super(CustomSetPasswordForm, self).__init__(*args, **kwargs)
        self.fields['new_password1'].widget.attrs.update({
            'class': 'form-control',
            'placeholder': 'رمز عبور جدید خود را وارد کنید' 
        })
        self.fields['new_password1'].label = ""
        self.fields['new_password1'].help_text = ""
        self.fields['new_password1'].error_messages.update({
            'required': 'رمز عبور الزامی است.',
            'too_short': 'رمز عبور باید حداقل 8 کاراکتر باشد.',
        })

        self.fields['new_password2'].widget.attrs.update({
            'class': 'form-control',
            'placeholder': 'تکرار رمز عبور جدید'
        })
        self.fields['new_password2'].label = ""
        self.fields['new_password2'].help_text = ""
        self.fields['new_password2'].error_messages.update({
            'required': 'تکرار رمز عبور الزامی است.',
        })

    def clean_new_password1(self):
            password1 = self.cleaned_data.get('new_password1')

            # Check for minimum length
            if len(password1) < 8:
                raise forms.ValidationError(self.fields['new_password1'].error_messages['too_short'])

            # Validate for common passwords and numeric passwords
            try:
                CustomCommonPasswordValidator().validate(password1)
                CustomNumericPasswordValidator().validate(password1)
            except ValidationError as e:
                # Clean the error message: remove brackets and unwanted characters including zero-width non-joiners
                error_message = str(e)
                error_message = re.sub(r'[\[\]\'\"\\]', '', error_message)  # Remove brackets and quotes
                error_message = error_message.replace('u200c', '').replace('u200b', '')  # Remove zero-width characters
                raise forms.ValidationError(error_message.strip())  # Use the cleaned error message

            return password1

    def clean_new_password2(self):
        password1 = self.cleaned_data.get('new_password1')
        password2 = self.cleaned_data.get('new_password2')

        if self.errors.get('new_password1'):
            raise forms.ValidationError(
                self.fields['new_password2'].error_messages.get('password_mismatch', 
                '')
            )
             
        if password1 != password2:
            raise forms.ValidationError(
                self.fields['new_password2'].error_messages.get('password_mismatch', 
                'رمز عبور و تکرار آن مطابقت ندارند.')
            )
        
        return password2




class CommentCreatForm(forms.ModelForm):
	class Meta:
		model = Comment
		fields = ['body']
		widgets = {
			'body' : forms.TextInput(attrs={'placeholder': 'لطفا دیدگاه خود را وارد کنید.'})
		}
		labels = {
			'body': ''
		}




class ReplyCreatForm(forms.ModelForm):
	class Meta:
		model = Reply
		fields = ['body']
		widgets = {
			'body' : forms.TextInput(attrs={'class':'form-control','placeholder': 'Add comment...'})
		}
		labels = {
			'body': ''
		}








class TestUploadForm(forms.Form):
    test_file = forms.FileField()