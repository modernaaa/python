from django.contrib import admin
from . import models
from django.contrib.auth.admin import UserAdmin

class EpisodeInline(admin.TabularInline):  # Use StackedInline for a different layout
    model = models.Episode
    extra = 1  # Number of empty forms to display for adding new episodes

@admin.register(models.Comic)
class ComicAdmin(admin.ModelAdmin):
    list_display = ('title', 'status', 'day_of_week')
    list_filter = ('status', 'day_of_week')
    search_fields = ('title',)
    filter_horizontal = ('related_comics',)
    inlines = [EpisodeInline]  # Add the inline for episodes


class EpisodeImageInline(admin.TabularInline):
    model = models.EpisodeImage
    extra = 1  # Number of empty forms to display for adding new images

@admin.register(models.Episode)
class EpisodeAdmin(admin.ModelAdmin):
    list_display = ('title', 'comic', 'episode_number', 'release_date')
    list_filter = ('comic',)
    search_fields = ('title',)
    inlines = [EpisodeImageInline]  # Add the inline for episode images

@admin.register(models.EpisodeImage)  # Register the EpisodeImage model if needed
class EpisodeImageAdmin(admin.ModelAdmin):
    list_display = ('episode', 'image_list')  # Display the episode and image in the admin



class CustomUserAdmin(UserAdmin):
    model = models.CustomUser
    fieldsets = UserAdmin.fieldsets + (
        (None, {'fields': ('phone_number',)}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        (None, {'fields': ('phone_number',)}),
    )
    list_display = ['username', 'phone_number', 'is_staff']

admin.site.register(models.CustomUser, CustomUserAdmin)


admin.site.register(models.Comment)
admin.site.register(models.Report)
admin.site.register(models.Reply)
admin.site.register(models.ReplyReport)
admin.site.register(models.Banner)
admin.site.register(models.MainBanner)
admin.site.register(models.Daily)
admin.site.register(models.New)
admin.site.register(models.Job)
admin.site.register(models.Submission)
admin.site.register(models.MobileBanner)
admin.site.register(models.MobileNew)
admin.site.register(models.MobileDaily)
admin.site.register(models.PhoneVerification)