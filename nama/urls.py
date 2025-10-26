from django.urls import path
from . import views
from django.contrib.auth import views as auth_views
from .forms import CustomSetPasswordForm

urlpatterns = [
    path('', views.home, name="home"),
    path('register/', views.register_user, name="register"),
    path('register_phone/', views.register_phone, name='register_phone'),
    path('verify_code/', views.verify_code, name='verify_code'),
    path('resend-code/', views.resend_code, name='resend_code'),

    path('login/', views.login_user, name="login"),
    path('logout', views.logout_user, name="logout"),

    path('password_reset/', views.password_reset_view, name='password_reset'),
    path('password_reset/done/', views.password_reset_done_view, name='password_reset_done'),
    path('reset/<uidb64>/<token>/', auth_views.PasswordResetConfirmView.as_view(template_name='registrations/password_reset_confirm.html', form_class=CustomSetPasswordForm), name='password_reset_confirm'),
    path('reset/done/', views.password_reset_complete_view, name='password_reset_complete'),

    path('comic/<int:pk>', views.comic, name="comic"),
    path('comic_save/<int:pk>', views.comic_save, name="comic_save"),
    path('comic/<int:comic_id>/episode/<int:episode_number>/', views.episode, name='episode'),
    path('comic/<int:comic_id>/episode_like/<int:episode_number>', views.episode_like, name="episode_like"),
    path('comic/<int:comic_id>/comment_sent/<int:episode_number>', views.comment_sent, name="comment_sent"),
    path('comic/<int:comic_id>/delete_comment/<int:pk>/', views.delete_comment, name='delete_comment'),
    path('comic/<int:comic_id>/comment/<int:pk>/edit/', views.edit_comment, name='edit_comment'),
    path('report_comment/<int:pk>/', views.report_comment, name='report_comment'),
    path('comment/like/<int:comment_id>/', views.like_comment, name='like_comment'),
    path('comment/dislike/<int:comment_id>/', views.dislike_comment, name='dislike_comment'),
    path('load_comments/<int:comic_id>/<int:episode_number>/', views.load_comments, name='load_comments'),
    path('reply_sent/<pk>/', views.reply_sent, name="reply_sent"),
    path('delete_reply/<pk>/', views.delete_reply, name="delete_reply"),
    path('reply/<int:pk>/edit/', views.edit_reply, name='edit_reply'),
    path('report_reply/<int:pk>/', views.report_reply, name='report_reply'),
    path('reply/like/<int:reply_id>/', views.like_reply, name='like_reply'),
    path('reply/dislike/<int:reply_id>/', views.dislike_reply, name='dislike_reply'),
    path('load_replies/<int:comment_id>/', views.load_replies, name='load_replies'),
    path('about/', views.about, name='about'),
    path('terms/', views.terms, name='terms'),
    path('contact/', views.contact, name='contact'),
    path('team/', views.team, name='team'),
    path('job/<int:job_id>/', views.job, name='job'),
    path('favorite/', views.favorite, name='favorite'),
    path('comics/', views.comics, name='comics'),
    path('comic/<int:comic_id>/episode/<int:episode_number>/comments/', views.comments, name='comments'),
]
