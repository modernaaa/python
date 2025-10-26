from django.db import models
from django.conf import settings
from django.contrib.contenttypes.fields import GenericRelation
import random
from django.contrib.auth.models import AbstractUser







class Genre(models.Model):
    name = models.CharField(max_length=20)

    class Meta:
        verbose_name_plural = "ژانر ها"

    def __str__(self):
        return self.name



class Comic(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField(max_length=500, null=True, blank=True,)
    created_at = models.DateTimeField(auto_now_add=True)
    ratings = GenericRelation('rating.Rating')
    saves = models.ManyToManyField(settings.AUTH_USER_MODEL,blank=True , related_name='saved')
    image = models.ImageField(null=True, blank=True, upload_to="images/")
    background = models.ImageField(null=True, blank=True, upload_to='posters/')
    mobile_background = models.ImageField(null=True, blank=True, upload_to='mobile_backgrounds/')
    poster = models.ImageField(null=True, blank=True, upload_to='posters/')
    banner = models.ImageField(null=True, blank=True, upload_to="banner/")
    mobile_image = models.ImageField(null=True, blank=True, upload_to="mobile_images/")
    views = models.PositiveIntegerField(default=0)
    is_new = models.BooleanField(default=False)
    related_comics = models.ManyToManyField('self', blank=True, symmetrical=False, related_name='related_to')
        # New field for status
    STATUS_CHOICES = [
        ('پخش', 'پخش'),
        ('پایان', 'پایان'),
    ]
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='پخش')

        # New field for the day of the week
    DAY_CHOICES = [
        ('شنبه', 'شنبه'),
        ('یکشنبه', 'یکشنبه'),
        ('دوشنبه', 'دوشنبه'),
        ('سه‌شنبه', 'سه‌شنبه'),
        ('چهارشنبه', 'چهارشنبه'),
        ('پنج‌شنبه', 'پنج‌شنبه'),
        ('جمعه', 'جمعه'),
    ]
    day_of_week = models.CharField(max_length=10, choices=DAY_CHOICES, default='یکشنبه')

    GENRE_CHOICES = [
    ('درام', 'درام'),
    ('فانتزی', 'فانتزی'),
    ('کمدی', 'کمدی'),
    ('اکشن', 'اکشن'),
    ('روزمره', 'روزمره'),
    ('عاشقانه', 'عاشقانه'),
    ('ابرقهرمانانه', 'ابرقهرمانانه'),
    ('علمی تخیلی', 'علمی تخیلی'),
    ('ترسناک', 'ترسناک'),
    ('ماورایی', 'ماورایی'),
    ('رازآلود', 'رازآلود'),
    ('ورزشی', 'ورزشی'),
    ('تاریخی', 'تاریخی'),
]
    genre = models.CharField(max_length=20, choices=GENRE_CHOICES, default='درام')
    sub_genre = models.CharField(max_length=20, choices=GENRE_CHOICES, default='درام')

    
    def number_of_saves(self):
        return self.saves.count()

    def total_likes(self):
        return sum(episode.number_of_likes() for episode in self.episodes.all())
    
    class Meta:
        verbose_name_plural = "کمیک ها"

    def __str__(self):
        return (
            # f"{self.user}"
            # f"({self.created_at:%Y-%m-%d %H:%M}): "
            f"{self.title}..."
        )


class Banner(models.Model):
    image = models.ImageField(null=True, blank=True, upload_to="main_banner/")


class MainBanner(models.Model):
    comic = models.ForeignKey(Comic, on_delete=models.CASCADE, related_name='banners')
    image = models.ImageField(upload_to='banners/')

    class Meta:
        verbose_name_plural = "Main Banners"

    def __str__(self):
        return f"Banner for {self.comic.title}"


class Daily(models.Model):
    comic = models.ForeignKey(Comic, on_delete=models.CASCADE, related_name='daily_img')
    image = models.ImageField(null=True, blank=True, upload_to='daily_img/')


class New(models.Model):
    comic = models.ForeignKey(Comic, on_delete=models.CASCADE, related_name='new_img')
    image = models.ImageField(null=True, blank=True, upload_to='new_img/')
    is_card_multi = models.BooleanField(default=False)



class ComicView(models.Model):
    comic = models.ForeignKey(Comic, on_delete=models.CASCADE)
    ip_address = models.GenericIPAddressField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('comic', 'ip_address')



class Episode(models.Model):
    comic = models.ForeignKey(Comic, related_name='episodes', on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    episode_number = models.PositiveIntegerField()
    likes = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name="episode_like", blank=True)
    release_date = models.DateField(null=True, blank=True)
    image = models.ImageField(null=True, blank=True, upload_to="episode_images/")

    def number_of_likes(self):
        return self.likes.count()

    class Meta:
        ordering = ['-episode_number']  # Order episodes by episode number in descending order
        unique_together = ('comic', 'episode_number')  # Ensure unique episode numbers per comic

    def __str__(self):
        return f"{self.title} (Episode {self.episode_number})"



class EpisodeImage(models.Model):
    episode = models.ForeignKey('Episode', related_name='image_list', on_delete=models.CASCADE)
    image_list = models.ImageField(upload_to="episode_image_list/")



class Comment(models.Model):
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='comments')
    episode = models.ForeignKey(Episode, on_delete=models.CASCADE, related_name='comments')
    body = models.TextField(max_length=500)
    created = models.DateField(auto_now_add=True)
    likes = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True, related_name='liked_comments')
    dislikes = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True, related_name='disliked_comments')

            
    class Meta:
        ordering = ['-id']

    def __str__(self):
        try:
            return f'{self.author.username} : {self.body[:30]}'
        except:
            return f'no author : {self.body[:30]}'



class Report(models.Model):
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    reason = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Report by {self.user.username} on comment {self.comment.id}'



class Reply(models.Model):
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="replies")
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE, related_name="replies")
    body = models.CharField(max_length=150)
    created = models.DateField(auto_now_add=True)
    likes = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True, related_name='replied_likes')
    dislikes = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True, related_name='replied_dislikes')


    def __str__(self):
        try:
            return f'{self.author.username} : {self.body[:30]}'
        except:
            return f'no author : {self.body[:30]}'



class ReplyReport(models.Model):
    reply = models.ForeignKey(Reply, on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    reason = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Report by {self.user.username} on reply {self.reply.id}'




class Job(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    conditions = models.TextField()
    tasks = models.TextField()
    test_file = models.FileField(upload_to='tests/')

    def __str__(self):
        return self.title




class Submission(models.Model):
    job = models.ForeignKey(Job, on_delete=models.CASCADE)
    user_file = models.FileField(upload_to='submissions/')
    submitted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Submission for {self.job.title} at {self.submitted_at}"
















class MobileBanner(models.Model):
    comic = models.ForeignKey(Comic, on_delete=models.CASCADE, related_name='mobile_banners')
    image = models.ImageField(upload_to='mobile_banners/')
    description = models.TextField(max_length=200, null=True, blank=True,)
    tags = models.CharField(max_length=30, null=True, blank=True)

    class Meta:
        verbose_name_plural = "Mobile Banners"

    def __str__(self):
        return f"Banner for {self.comic.title}"


class MobileNew(models.Model):
    comic = models.ForeignKey(Comic, on_delete=models.CASCADE, related_name='mobile_new_img')
    image = models.ImageField(null=True, blank=True, upload_to='mobile_new_img/')


class MobileDaily(models.Model):
    comic = models.ForeignKey(Comic, on_delete=models.CASCADE, related_name='mobile_daily_img')






class EpisodeRead(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    episode = models.ForeignKey('Episode', on_delete=models.CASCADE)
    read_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'episode')






class PhoneVerification(models.Model):
    phone_number = models.CharField(max_length=15)
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)

    def generate_code(self):
        self.code = str(random.randint(100000, 999999))
        self.save()




class CustomUser(AbstractUser):
    phone_number = models.CharField(max_length=15, unique=True)

    def __str__(self):
        return self.username