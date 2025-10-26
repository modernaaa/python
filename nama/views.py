from django.shortcuts import render, redirect, get_object_or_404
from django.http import JsonResponse
from django.contrib import messages
from .forms import SignUpForm, CommentCreatForm, ReplyCreatForm
from django.contrib.auth import authenticate, login, logout
from .forms import PasswordResetForm
from django.contrib.auth.views import PasswordResetDoneView, PasswordResetCompleteView
from .forms import PasswordResetForm, TestUploadForm
from .decorators import redirect_authenticated_user
from .models import Comic, ComicView, Episode, Comment, Report, Reply, Banner, MainBanner, Daily, New, Job, Submission, MobileBanner, MobileNew, MobileDaily, EpisodeRead, PhoneVerification, CustomUser
from rating.models import Rating
from django.contrib.contenttypes.models import ContentType
from django.db.models import Avg
import jdatetime
from jdatetime import date as jdate
from django.db.models import Q
from django.db.models import Avg, Count, F, ExpressionWrapper, FloatField
from django.db.models import Max
from django_user_agents.utils import get_user_agent
from datetime import timedelta
from django.utils import timezone
from datetime import date, datetime, timedelta
import random




import ghasedak_sms
from django.conf import settings

# Initialize Ghasedak instance
sms_api = ghasedak_sms.Ghasedak(settings.GHASEDAK_API_KEY)

def send_single_sms(receptor, message):
    response = sms_api.send_single_sms(
        ghasedak_sms.SendSingleSmsInput(
            message=message,
            receptor=receptor,
            line_number='30005088'  # Set your line number
        )
    )
    return response

def send_bulk_sms(receptors, message):
    response = sms_api.send_bulk_sms(
        ghasedak_sms.SendBulkInput(
            message=message,
            receptors=receptors,
            line_number='30005088'   # Set your line number
        )
    )
    return response




def home(request):
    comics = Comic.objects.all()
    banner = Banner.objects.first()
    banners = MainBanner.objects.all()
    daily = Daily.objects.all()
    new = New.objects.all()
    
    # Get the comics for the first and second slides
    card_single_comics = new.filter(is_card_multi=False)
    card_multi_comics = new.filter(is_card_multi=True)

    # Slice the comics for the first and second slides
    first_slide_single = card_single_comics[:3]  # First 3 single comics
    second_slide_single = card_single_comics[3:6]  # Next 3 single comics
    first_slide_multi = card_multi_comics[:1]  # First multi comic
    second_slide_multi = card_multi_comics[1:2]  # Next multi comic

    # Update the queries to include both genre and sub-genre
    comedy_comics = Comic.objects.filter(Q(genre='کمدی') | Q(sub_genre='کمدی')).order_by('?')[:4]  # 4 random comedy comics
    fantasy_comics = Comic.objects.filter(Q(genre='فانتزی') | Q(sub_genre='فانتزی')).order_by('?')[:4]  # 4 random fantasy comics

    # Get new comics and calculate the popularity
    new_comics = Comic.objects.filter(is_new=True).annotate(
        saves_count=Count('saves'),
        views_count=F('views')
    ).order_by('-saves_count', '-views_count')[:5]  # Get top 5 popular new comics

    # Get the top 5 popular comics overall
    popular_comics = Comic.objects.annotate(
        saves_count=Count('saves'),
        views_count=F('views')
    ).order_by('-saves_count', '-views_count')[:5]  # Get top 5 popular comics

    selected_genre = request.GET.get('genre', 'همه')  # Default to 'ALL'
    selected_genre_display = 'همه' if selected_genre == 'همه' else selected_genre  # Display for button

    # Initialize top_genre_comics
    top_genre_comics = []

    if selected_genre == 'همه':
        top_genre_comics = Comic.objects.annotate(
            saves_count=Count('saves'),
            views_count=F('views')
        ).order_by('-saves_count', '-views_count')[:5]  # Get top 5 comics
    else:
        top_genre_comics = Comic.objects.filter(Q(genre=selected_genre) | Q(sub_genre=selected_genre)).annotate(
            saves_count=Count('saves'),
            views_count=F('views')
        ).order_by('-saves_count', '-views_count')[:5]

    # Check if the request is an AJAX request
    if request.headers.get('x-requested-with') == 'XMLHttpRequest':
        # Return only the top genre comics as JSON
        return JsonResponse({
            "top_genre_comics": [
                {
                    "id": comic.id,
                    "title": comic.title,
                    "image_url": comic.image.url,
                    "genre": comic.genre,
                }
                for comic in top_genre_comics
            ]
        })

    # User-Agent detection
    user_agent = request.META.get('HTTP_USER_AGENT', '')
    is_mobile = 'Mobile' in user_agent or 'Android' in user_agent or 'iPhone' in user_agent

    # Choose the template based on the user-agent
    template_name = 'mobile_templates/mobile_home.html' if is_mobile else 'home.html'

    # Query the MobileBanner model
    mobile_banners = MobileBanner.objects.all()  # Get all mobile banners
    mobile_new = MobileNew.objects.all()
    mobile_daily = MobileDaily.objects.all()

    mobile_fantasy_comics = Comic.objects.filter(Q(genre='فانتزی') | Q(sub_genre='فانتزی')).order_by('?')[:10]
    mobile_drama_comics = Comic.objects.filter(Q(genre='درام') | Q(sub_genre='درام')).order_by('?')[:10]

    # Preprocess mobile banners to split tags
    for mobile_banner in mobile_banners:
        mobile_banner.tag_list = mobile_banner.tags.split(',') if mobile_banner.tags else []

    return render(request, template_name, {
        "comics": comics,
        "banner": banner,
        "banners": banners,
        "daily": daily,
        "new": new,
        "first_slide_single": first_slide_single,
        "second_slide_single": second_slide_single,
        "first_slide_multi": first_slide_multi,
        "second_slide_multi": second_slide_multi,
        "comedy_comics": comedy_comics,
        "fantasy_comics": fantasy_comics,
        "new_comics": new_comics,
        "top_genre_comics": top_genre_comics,
        "selected_genre": selected_genre,
        "selected_genre_display": selected_genre_display,
        "mobile_banners": mobile_banners,
        "mobile_new": mobile_new,
        "mobile_daily": mobile_daily,
        "mobile_fantasy_comics": mobile_fantasy_comics,
        "mobile_drama_comics": mobile_drama_comics,
        "popular_comics": popular_comics,
    })





def about(request):
    return render(request, 'about.html')

def terms(request):
    return render(request, 'terms.html')

def contact(request):
    return render(request, 'contact.html')

def team(request):
    jobs = Job.objects.all()  # Fetch all job postings
    return render(request, 'team.html', {'jobs': jobs})

def job(request, job_id):
    # Check if the user is authenticated
    if not request.user.is_authenticated:
        return redirect('home')  # Redirect to the home page if not authenticated

    job = Job.objects.get(id=job_id)
    
    if request.method == 'POST':
        form = TestUploadForm(request.POST, request.FILES)
        if form.is_valid():
            if 'test_file' not in request.FILES or request.FILES['test_file'] is None:
                # In case the file field is empty
                messages.error(request, "لطفاً یک فایل انتخاب کنید.")
                return render(request, 'job.html', {'job': job, 'form': form})
            
            # Handle the uploaded file
            uploaded_file = request.FILES['test_file']
            submission = Submission(job=job, user_file=uploaded_file)
            messages.success(request, "ارسال شما با موفقیت انجام شد. در صورت پذیرش، از طریق ایمیل اطلاع رسانی میشود. از علاقه‌مندی شما به پیوستن به تیم ما سپاسگزاریم .")
            submission.save()
            return redirect('home')  # Redirect to a success page
    else:
        form = TestUploadForm()

    return render(request, 'job.html', {'job': job, 'form': form})


def comics(request):
    # Fetch comics grouped by day of the week
    comics_by_day = {
        'شنبه': Comic.objects.filter(day_of_week='شنبه'),
        'یکشنبه': Comic.objects.filter(day_of_week='یکشنبه'),
        'دوشنبه': Comic.objects.filter(day_of_week='دوشنبه'),
        'سه‌شنبه': Comic.objects.filter(day_of_week='سه‌شنبه'),
        'چهارشنبه': Comic.objects.filter(day_of_week='چهارشنبه'),
        'پنج‌شنبه': Comic.objects.filter(day_of_week='پنج‌شنبه'),
        'جمعه': Comic.objects.filter(day_of_week='جمعه'),
    }

    # User-Agent detection
    user_agent = request.META.get('HTTP_USER_AGENT', '')
    is_mobile = 'Mobile' in user_agent or 'Android' in user_agent or 'iPhone' in user_agent

    # Choose the template based on the user-agent
    template_name = 'mobile_templates/mobile_comics.html' if is_mobile else 'comics.html'

    return render(request, template_name, {'comics_by_day': comics_by_day})



def favorite(request):
    if not request.user.is_authenticated:
        return redirect('login')

    # Get the comics saved by the user
    saved_comics = Comic.objects.filter(saves=request.user)  # Assuming 'saves' is the related name for the ManyToManyField
    
    saved_comics = saved_comics.annotate(latest_episode_date=Max('episodes__release_date'))
    persian_months = [
        "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
        "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
    ]
    
    for comic in saved_comics:
        # Convert the latest episode date to Jalali
        if comic.latest_episode_date:
            jalali_date = jdate.fromgregorian(date=comic.latest_episode_date)
            month_name = persian_months[jalali_date.month - 1]  # Get the Persian month name
            comic.jalali_latest_episode_date = f"{jalali_date.day} {month_name} {jalali_date.year}"
        else:
            comic.jalali_latest_episode_date = None  # Handle if no latest episode date

        for episode in comic.episodes.all():  # Assuming you have a related name for episodes
            if episode.release_date:
                jalali_date = jdate.fromgregorian(date=episode.release_date)
                month_name = persian_months[jalali_date.month - 1]  # Get the Persian month name
                episode.jalali_release_date = f"{jalali_date.day} {month_name} {jalali_date.year}"
            else:
                episode.jalali_release_date = None  # Handle if no release date

    # User-Agent detection
    user_agent = request.META.get('HTTP_USER_AGENT', '')
    is_mobile = 'Mobile' in user_agent or 'Android' in user_agent or 'iPhone' in user_agent

    # Choose the template based on the user-agent
    template_name = 'mobile_templates/mobile_favorite.html' if is_mobile else 'favorite.html'

    return render(request, template_name, {'saved_comics': saved_comics})




@redirect_authenticated_user
def register_user(request):
    phone = request.session.get('verified_phone')  # Get verified phone number

    if not phone:
        messages.error(request, "شماره تلفن تایید نشده است.")
        return redirect('register_phone')

    # Check if phone number is already registered
    if CustomUser.objects.filter(phone_number=phone).exists():
        messages.error(request, "این شماره تلفن قبلاً ثبت شده است.")
        return redirect('login')

    if request.method == 'POST':
        form = SignUpForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.phone_number = phone
            user.save()
            PhoneVerification.objects.filter(phone_number=phone).delete()

            username = form.cleaned_data['username']
            password = form.cleaned_data['password1']
            user = authenticate(username=username, password=password)
            login(request, user)
            messages.success(request, "شما با موفقیت ثبت نام کردید.")
            return redirect('home')
    else:
        form = SignUpForm()

    return render(request, 'register.html', {'form': form})









@redirect_authenticated_user
def register_phone(request):
    PhoneVerification.objects.filter(created_at__lt=timezone.now() - timedelta(minutes=2)).delete()

    if request.method == 'POST':
        phone = request.POST.get('phone', '').strip()
        if not phone or len(phone) != 11:
            messages.error(request, "شماره تلفن باید ۱۱ رقم باشد.")
            return render(request, 'registrations/register_phone.html')

        # Check if phone is already registered
        if CustomUser.objects.filter(phone_number=phone).exists():
            messages.error(request, "این شماره تلفن قبلاً ثبت شده است.")
            return redirect('login')

        # Check cooldown
        existing = PhoneVerification.objects.filter(phone_number=phone).first()
        if existing and existing.created_at > timezone.now() - timedelta(minutes=2):
            messages.error(request, "کد قبلاً ارسال شده است. لطفاً تا ۲ دقیقه صبر کنید.")
            return render(request, 'registrations/register_phone.html')

        # Generate verification code
        code = str(random.randint(100000, 999999))
        PhoneVerification.objects.update_or_create(
            phone_number=phone,
            defaults={'code': code, 'created_at': timezone.now()}
        )
        
        # Send SMS
        send_single_sms(phone, f"کد تایید شما: {code}")

        request.session['code_sent_time'] = timezone.now().isoformat()
        request.session['phone'] = phone
        messages.success(request, f"کد تایید به شماره {phone} ارسال شد.")
        return redirect('verify_code')

    return render(request, 'registrations/register_phone.html')





@redirect_authenticated_user
def verify_code(request):
    phone = request.session.get('phone')
    code_sent_time = request.session.get('code_sent_time')

    # 🔹 Calculate remaining time for countdown
    remaining_seconds = 0
    if code_sent_time:
        sent_time = datetime.fromisoformat(code_sent_time)
        elapsed = (timezone.now() - sent_time).total_seconds()
        remaining_seconds = max(0, 120 - int(elapsed))  # 2 minutes = 120 seconds

    if not phone:
        return redirect('register_phone')

    if request.method == 'POST':
        code = request.POST.get('code')
        try:
            verification = PhoneVerification.objects.get(phone_number=phone)

            # 🔒 Check if code is expired
            if verification.created_at < timezone.now() - timedelta(minutes=2):
                messages.error(request, "کد منقضی شده است. لطفاً دوباره درخواست دهید.")
                return redirect('register_phone')

            # ✅ Check if code matches
            if verification.code == code:
                request.session['verified_phone'] = phone
                messages.success(request, "شماره تایید شد.")
                return redirect('register')
            else:
                messages.error(request, "کد وارد شده صحیح نیست.")
                return redirect('verify_code')

        except PhoneVerification.DoesNotExist:
            messages.error(request, "شماره تلفن معتبر نیست.")
            return redirect('register_phone')

    return render(request, 'registrations/verify_code.html', {
        'remaining_seconds': remaining_seconds
    })



from django.views.decorators.http import require_POST

@require_POST
def resend_code(request):
    phone = request.session.get('phone')
    if not phone:
        return redirect('register_phone')

    # Check cooldown
    existing = PhoneVerification.objects.filter(phone_number=phone).first()
    if existing and existing.created_at > timezone.now() - timedelta(minutes=2):
        messages.error(request, "کد قبلاً ارسال شده است. لطفاً تا ۲ دقیقه صبر کنید.")
        return redirect('verify_code')

    # Generate new code
    code = str(random.randint(100000, 999999))
    PhoneVerification.objects.update_or_create(
        phone_number=phone,
        defaults={'code': code, 'created_at': timezone.now()}
    )
    
    # Send SMS
    send_single_sms(phone, f"کد جدید شما: {code}")

    request.session['code_sent_time'] = timezone.now().isoformat()
    messages.success(request, f"کد جدید به شماره {phone} ارسال شد.")
    return redirect('verify_code')






@redirect_authenticated_user
def login_user(request):
    phone_error = None
    password_error = None

    if request.method == "POST":
        phone = request.POST.get('phone')
        password = request.POST.get('password')

        if not phone:
            phone_error = "لطفاً شماره تلفن را وارد کنید."
        if not password:
            password_error = "لطفاً رمز عبور را وارد کنید."

        if phone and password:
            user_queryset = CustomUser.objects.filter(phone_number=phone)

            if user_queryset.exists():
                user = user_queryset.first()
                user = authenticate(request, username=user.username, password=password)

                if user is not None:
                    login(request, user)
                    messages.success(request, "شما با موفقیت وارد حساب کاربری خود شدید.")
                    return redirect('home')
                else:
                    password_error = "رمز عبور اشتباه است."
            else:
                phone_error = "کاربری با این شماره تلفن وجود ندارد."

        return render(request, 'login.html', {
            'phone_error': phone_error,
            'password_error': password_error,
            'phone': phone,
        })

    return render(request, 'login.html', {})





def logout_user(request):
    logout(request)
    messages.success(request, ("شما از حساب کاربری خود خارج شدید."))
    return redirect('home')






# @redirect_authenticated_user
# def password_reset_view(request):
#     if request.method == 'POST':
#         form = PasswordResetForm(request.POST)
#         if form.is_valid():
#             form.save(request=request)
#             return redirect('password_reset_done')
#     else:
#         form = PasswordResetForm()

#     return render(request, 'registrations/password_reset_form.html', {'form': form})


@redirect_authenticated_user
def password_reset_view(request):
    if request.method == 'POST':
        form = PasswordResetForm(request.POST)
        if form.is_valid():
            phone_number = form.cleaned_data['phone_number']
            # Find the user based on their phone number
            try:
                user = CustomUser.objects.get(phone_number=phone_number)
                
                # Create a PhoneVerification instance and generate a code
                verification = PhoneVerification(phone_number=phone_number)
                verification.generate_code()
                
                # Send the code via SMS
                # send_password_reset_sms(verification.code, phone_number)
                
                return redirect('password_reset_done')  # Redirect to done page
            except CustomUser.DoesNotExist:
                form.add_error('phone_number', 'این شماره تلفن با هیچ کاربری مطابقت ندارد.')
    else:
        form = PasswordResetForm()

    return render(request, 'registrations/password_reset_form.html', {'form': form})



# def send_password_reset_sms(code, phone_number):
#     client = Client('TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN')
#     message = f"کد تأیید بازنشانی رمز عبور شما: {code}"
#     client.messages.create(
#         body=message,
#         from_='YOUR_TWILIO_PHONE_NUMBER',
#         to=phone_number
#     )



@redirect_authenticated_user
def password_reset_done_view(request):
    return PasswordResetDoneView.as_view(template_name='registrations/password_reset_done.html')(request)

@redirect_authenticated_user
def password_reset_complete_view(request):
    return PasswordResetCompleteView.as_view(template_name='registrations/password_reset_complete.html')(request)



import jdatetime
from django.shortcuts import render, get_object_or_404
from django.db.models import Avg
from django.contrib.contenttypes.models import ContentType
from django.core.paginator import Paginator, EmptyPage, PageNotAnInteger






def comic(request, pk):
    comic = get_object_or_404(Comic.objects.prefetch_related('episodes', 'related_comics'), id=pk)
    related_comics = comic.related_comics.all()[:3] if comic.related_comics.exists() else []

    # Track views by IP
    ip_address = request.META.get('REMOTE_ADDR')
    if not ComicView.objects.filter(comic=comic, ip_address=ip_address).exists():
        comic.views += 1
        comic.save()
        ComicView.objects.create(comic=comic, ip_address=ip_address)

    # Calculate average rating
    rating = Rating.objects.filter(
        content_type=ContentType.objects.get_for_model(Comic),
        object_id=comic.id
    ).aggregate(average=Avg('average'))

    average_rating = rating['average'] or 0
    rating_settings = Rating.objects.filter(
        object_id=comic.id,
        content_type=ContentType.objects.get_for_model(Comic)
    ).first()
    if rating_settings:
        average_rating *= rating_settings.settings.rates

    # Get all episodes for the comic
    episodes_list = comic.episodes.all()

    # Detect device type
    user_agent = request.META.get('HTTP_USER_AGENT', '')
    is_mobile = 'Mobile' in user_agent or 'Android' in user_agent or 'iPhone' in user_agent

    # Extract episode IDs for read tracking
    episode_ids = [ep.id for ep in episodes_list]
    read_episode_ids = []
    if request.user.is_authenticated:
        read_episode_ids = list(
            EpisodeRead.objects.filter(user=request.user, episode_id__in=episode_ids)
            .values_list('episode_id', flat=True)
        )

    # Handle pagination for desktop
    if is_mobile:
        episodes = episodes_list
        paginator = None
        page_chunks = None
        current_chunk = None
        total_pages = None
        previous_page_number = None
        next_page_number = None
    else:
        paginator = Paginator(episodes_list, 10)
        page_number = request.GET.get('page', 1)
        try:
            episodes = paginator.page(page_number)
        except PageNotAnInteger:
            episodes = paginator.page(1)
        except EmptyPage:
            episodes = paginator.page(paginator.num_pages)

        current_page = episodes.number
        total_pages = paginator.num_pages
        current_chunk = (current_page - 1) // 10
        start_page = current_chunk * 10 + 1
        end_page = min(start_page + 10, total_pages + 1)
        page_chunks = list(range(start_page, end_page))
        previous_page_number = (current_chunk - 1) * 10 + 1 if current_chunk > 0 else None
        next_page_number = (current_chunk + 1) * 10 + 1 if current_chunk < (total_pages // 10) else None

    # Convert release dates to Jalali and mark recent uploads
    persian_months = [
        "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
        "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
    ]

    for episode in episodes:
        if episode.release_date:
            if isinstance(episode.release_date, date) and not isinstance(episode.release_date, datetime):
                episode.release_date = datetime.combine(episode.release_date, datetime.min.time())
            episode.release_date = timezone.make_aware(episode.release_date)
            jalali_date = jdate.fromgregorian(date=episode.release_date)
            month_name = persian_months[jalali_date.month - 1]
            episode.jalali_release_date = f"{jalali_date.day} {month_name} {jalali_date.year}"
            episode.is_recent = timezone.now() - episode.release_date < timedelta(hours=30)
        else:
            episode.jalali_release_date = None
            episode.is_recent = False

    template_name = 'mobile_templates/mobile_comic.html' if is_mobile else 'comic.html'

    context = {
        'comic': comic,
        'average': average_rating,
        'episodes': episodes,
        'related_comics': related_comics,
        'number_of_ratings': rating['average'],
        'paginator': paginator,
        'page_chunks': page_chunks,
        'current_chunk': current_chunk,
        'total_pages': total_pages,
        'previous_page_number': previous_page_number,
        'next_page_number': next_page_number,
        'read_episode_ids': read_episode_ids,
    }

    return render(request, template_name, context)




# def saved(request, pk):
#     if request.user.is_authenticated:
#         if request.user.id == pk:
#             comics = Comic.objects.filter(saves=request.user)  # Filter by the current user
#             return render(request, 'saves.html', {'comics': comics})
#         else:
#             messages.success(request, ("this is not your saves."))
#             return redirect('home')
#     else:
#         messages.success(request, ("You must be logged in."))
#         return redirect('home')







def comic_save(request, pk):
    if request.user.is_authenticated:
        comic = get_object_or_404(Comic, id=pk)

        
        if request.user in comic.saves.all():
            
            comic.saves.remove(request.user)
        else:
            
            comic.saves.add(request.user)

        
        return redirect(request.META.get("HTTP_REFERER"))
    else:
            return redirect('login')




def get_episode_context(comic_id, episode_number, commentform, page_number=1):
    comic = get_object_or_404(Comic, id=comic_id)
    episode = get_object_or_404(Episode, episode_number=episode_number, comic_id=comic_id)
    comments = Comment.objects.filter(episode=episode)

    # Pagination for comments
    paginator = Paginator(comments, 10)  # Show 10 comments per page
    page_obj = paginator.get_page(page_number)

    # Prepare Jalali date for comments and replies
    persian_months = [
        "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
        "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
    ]
    
    for comment in page_obj:
        # Process comment date
        if comment.created:
            jalali_date = jdate.fromgregorian(date=comment.created)
            month_name = persian_months[jalali_date.month - 1]
            comment.jalali_created = f"{jalali_date.day} {month_name} {jalali_date.year}"
        else:
            comment.jalali_created = None

        # Fetch replies for the comment with pagination
        replies = comment.replies.all()  # Assuming you have a related_name='replies' in your Reply model
        paginator_replies = Paginator(replies, 10)  # Show 10 replies per page
        comment.replies_list = paginator_replies.get_page(1)  # Get the first page of replies

        # Process replies dates
        for reply in comment.replies_list:
            if reply.created:
                jalali_date = jdate.fromgregorian(date=reply.created)
                month_name = persian_months[jalali_date.month - 1]
                reply.jalali_created = f"{jalali_date.day} {month_name} {jalali_date.year}"
            else:
                reply.jalali_created = None

        # Attach total replies count to the comment
        comment.total_replies = replies.count()  # Total replies for the comment

    # Get the previous and next posts
    previous_post = Episode.objects.filter(episode_number__lt=episode.episode_number, comic=comic).order_by('-episode_number').first()
    next_post = Episode.objects.filter(episode_number__gt=episode.episode_number, comic=comic).order_by('episode_number').first()
    images = episode.image_list.all()
    all_episodes = Episode.objects.filter(comic=comic).order_by('episode_number')

    # Fetch related comics
    related_comics = comic.related_comics.all()[:3] if comic.related_comics.exists() else []

    return {
        'episode': episode,
        'comic': comic,
        'previous_post': previous_post,
        'next_post': next_post,
        'images': images,
        'all_episodes': all_episodes,
        'current_episode_number': episode_number,
        'commentform': commentform,
        'comments': page_obj,  # Return only the paginated comments
        'has_next': page_obj.has_next(),  # Indicate if there are more comments
        'total_comments': comments.count(),  # Add total count of comments
        'related_comics': related_comics,  # Add related comics to the context
    }





def episode_like(request, comic_id, episode_number):
    if request.user.is_authenticated:
        comic = get_object_or_404(Comic, id=comic_id)
        episode = get_object_or_404(Episode, comic=comic, episode_number=episode_number)
        if episode.likes.filter(id=request.user.id):
            episode.likes.remove(request.user)
        else:
            episode.likes.add(request.user)

        return redirect(request.META.get("HTTP_REFERER"))
    
    else:
        return redirect('login')



def episode(request, comic_id, episode_number):
    commentform = CommentCreatForm()
    context = get_episode_context(comic_id, episode_number, commentform)

    # Mark episode as read
    if request.user.is_authenticated:
        EpisodeRead.objects.get_or_create(user=request.user, episode=context['episode'])

    # User-Agent detection
    user_agent = request.META.get('HTTP_USER_AGENT', '')
    is_mobile = 'Mobile' in user_agent or 'Android' in user_agent or 'iPhone' in user_agent

    # Choose the template based on the user-agent
    template_name = 'mobile_templates/mobile_episode.html' if is_mobile else 'episode.html'
    return render(request, template_name, context)







def comment_sent(request, comic_id, episode_number):
    # Update the query to include comic_id
    episode = get_object_or_404(Episode, episode_number=episode_number, comic_id=comic_id)

    persian_months = [
        "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
        "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
    ]

    if request.method == 'POST':
        form = CommentCreatForm(request.POST)
        if form.is_valid():
            comment = form.save(commit=False)
            comment.author = request.user
            comment.episode = episode
            comment.save()

            # Process the created date for the newly saved comment
            if comment.created:
                jalali_date = jdate.fromgregorian(date=comment.created)
                month_name = persian_months[jalali_date.month - 1]
                comment.jalali_created = f"{jalali_date.day} {month_name} {jalali_date.year}"
            else:
                comment.jalali_created = None
            
            total_replies_count = {}
            replies_count = comment.replies.count()
            total_replies_count[comment.id] = replies_count

            replies_data = []
            for reply in comment.replies.all()[:10]:  # Limit to first 10 replies
                # Convert the reply creation date to Jalali
                if reply.created:
                    jalali_reply_date = jdate.fromgregorian(date=reply.created)
                    reply_month_name = persian_months[jalali_reply_date.month - 1]
                    reply.jalali_created = f"{jalali_reply_date.day} {reply_month_name} {jalali_reply_date.year}"
                else:
                    reply.jalali_created = None
            
                replies_data.append({
                    'id': reply.id,
                    'username': reply.author.username,
                    'created': reply.jalali_created,  # Use the Jalali date for replies
                    'body': reply.body,
                    'likes_count': reply.likes.count(),
                    'dislikes_count': reply.dislikes.count(),
                    'user_liked_reply': request.user in reply.likes.all(),
                    'user_disliked_reply': request.user in reply.dislikes.all(),
                })

            # Return a JSON response with the new comment data
            return JsonResponse({
                'success': True,
                'comment': {
                    'id': comment.id,
                    'body': comment.body,
                    'author': comment.author.username,
                    'created': comment.jalali_created,
                    'likes_count': comment.likes.count(),
                    'dislikes_count': comment.dislikes.count(),
                    'user_liked': request.user in comment.likes.all(),
                    'user_disliked': request.user in comment.dislikes.all(),
                    'total_replies': replies_count,
                    'replies_list': replies_data,
                }
            })
        else:
            # If the form is not valid, return errors
            return JsonResponse({
                'success': False,
                'errors': form.errors
            })

    return JsonResponse({'success': False, 'errors': 'Invalid request method.'})


def delete_comment(request, comic_id, pk):
    comment = get_object_or_404(Comment, id=pk)

    if request.method == 'POST':
        comment.delete()
        return JsonResponse({'success': True, 'message': "دیدگاه شما پاک شد."})
    
    return JsonResponse({'success': False, 'message': "خطا در حذف دیدگاه."}, status=400)





def edit_comment(request, comic_id, pk):
    comment = get_object_or_404(Comment, id=pk)

    if request.method == 'POST':
        body = request.POST.get('body')
        if body:
            comment.body = body
            comment.save()
            return JsonResponse({'success': True, 'new_body': comment.body})
    return JsonResponse({'success': False})







from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.decorators import login_required
import json

@csrf_exempt
@login_required  # Ensure that only authenticated users can access this view
def report_comment(request, pk):
    if request.method == 'POST':
        data = json.loads(request.body)
        reason = data.get('reason')

        comment = get_object_or_404(Comment, id=pk)
        report = Report.objects.create(comment=comment, user=request.user, reason=reason)

        return JsonResponse({'success': True})

    return JsonResponse({'success': False}, status=400)




from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from .models import Comment

def like_comment(request, comment_id):
    if request.user.is_authenticated:
        comment = get_object_or_404(Comment, id=comment_id)
        if comment.author == request.user:
            return JsonResponse({'error': 'شما نمیتوانید به دیدگاه خود واکنش دهید.'}, status=403)

        if request.user in comment.likes.all():
            comment.likes.remove(request.user)
            liked = False
        else:
            comment.likes.add(request.user)
            liked = True
            if request.user in comment.dislikes.all():
                comment.dislikes.remove(request.user)  # Remove dislike if it exists
        return JsonResponse({'liked': liked, 'likes_count': comment.likes.count(), 'dislikes_count': comment.dislikes.count()})

    return JsonResponse({'error': 'User not authenticated'}, status=403)

def dislike_comment(request, comment_id):
    if request.user.is_authenticated:
        comment = get_object_or_404(Comment, id=comment_id)
        if comment.author == request.user:
            return JsonResponse({'error': 'شما نمیتوانید به دیدگاه خود واکنش دهید.'}, status=403)

        if request.user in comment.dislikes.all():
            comment.dislikes.remove(request.user)
            disliked = False
        else:
            comment.dislikes.add(request.user)
            disliked = True
            if request.user in comment.likes.all():
                comment.likes.remove(request.user)  # Remove like if it exists
        return JsonResponse({'disliked': disliked, 'likes_count': comment.likes.count(), 'dislikes_count': comment.dislikes.count()})

    return JsonResponse({'error': 'User not authenticated'}, status=403)





def load_comments(request, comic_id, episode_number):
    try:
        episode = get_object_or_404(Episode, episode_number=episode_number)
        comments = Comment.objects.filter(episode=episode)
        paginator = Paginator(comments, 10)  # Show 10 comments per page

        # Convert page_number to an int
        page_number = request.GET.get('page', 1)
        page_number = int(page_number)  # Cast it to integer to handle string issues

        # Use Safe Calls to prevent EmptyPage error
        page_obj = paginator.get_page(page_number)

        # Prepare Jalali date for comments
        persian_months = [
            "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
            "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
        ]
        
        comments_data = []
        total_replies_count = {}

        for comment in page_obj:
            # Convert the comment creation date to Jalali
            if comment.created:
                jalali_date = jdate.fromgregorian(date=comment.created)
                month_name = persian_months[jalali_date.month - 1]
                comment.jalali_created = f"{jalali_date.day} {month_name} {jalali_date.year}"
            else:
                comment.jalali_created = None

            replies_count = comment.replies.count()  # Count of replies for each comment
            total_replies_count[comment.id] = replies_count  # Store replies count in the dictionary

            # Load replies as well
            replies_data = []
            for reply in comment.replies.all()[:10]:  # Limit to first 10 replies
                # Convert the reply creation date to Jalali
                if reply.created:
                    jalali_reply_date = jdate.fromgregorian(date=reply.created)
                    reply_month_name = persian_months[jalali_reply_date.month - 1]
                    reply.jalali_created = f"{jalali_reply_date.day} {reply_month_name} {jalali_reply_date.year}"
                else:
                    reply.jalali_created = None

                replies_data.append({
                    'id': reply.id,
                    'username': reply.author.username,
                    'created': reply.jalali_created,  # Use the Jalali date for replies
                    'body': reply.body,
                    'likes_count': reply.likes.count(),
                    'dislikes_count': reply.dislikes.count(),
                    'user_liked_reply': request.user in reply.likes.all(),
                    'user_disliked_reply': request.user in reply.dislikes.all(),
                    'is_author': reply.author == request.user  # Check if the current user is the author of the reply
                })

            comments_data.append({
                'id': comment.id,
                'username': comment.author.username,
                'created': comment.jalali_created,
                'body': comment.body,
                'likes_count': comment.likes.count(),
                'dislikes_count': comment.dislikes.count(),
                'user_liked': request.user in comment.likes.all(),
                'user_disliked': request.user in comment.dislikes.all(),
                'author_id': comment.author.id,
                'total_replies': replies_count,
                'replies_list': replies_data,
            })

        return JsonResponse({
            'comments': comments_data,
            'has_next': page_obj.has_next(),
            'total_replies_count': total_replies_count,  # Include this in the main response
            'userIsAuthenticated': request.user.is_authenticated,
        })
    except Exception as e:
        print(f"Error in load_comments: {str(e)}")  # Log the error to the console
        return JsonResponse({'error': str(e)}, status=500)








@login_required
def reply_sent(request, pk):
    comment = get_object_or_404(Comment, id=pk)

    persian_months = [
        "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
        "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
    ]

    if request.method == 'POST':
        form = ReplyCreatForm(request.POST)
        if form.is_valid():
            reply = form.save(commit=False)
            reply.author = request.user
            reply.comment = comment
            reply.save()

            # Convert and prepare the created date to Jalali
            jalali_date = jdatetime.datetime.fromgregorian(date=reply.created)
            month_name = persian_months[jalali_date.month - 1]
            jalali_created = f"{jalali_date.day} {month_name} {jalali_date.year}"

            # Prepare data to send back to client
            response_data = {
                'success': True,
                'reply': {
                    'id': reply.id,
                    'username': reply.author.username,
                    'created': jalali_created,  # Return the formatted date
                    'body': reply.body,
                    'likes_count': reply.likes.count(),  # Add likes count
                    'dislikes_count': reply.dislikes.count(),  # Add dislikes count
                    'is_author': reply.author == request.user  # Check if the current user is the author
                },
                'comment': {
                    'id': comment.id,
                },
            }

            return JsonResponse(response_data)

    # If the form is not valid, return an error response
    return JsonResponse({'success': False, 'errors': form.errors})





@login_required
def delete_reply(request, pk):
    reply = get_object_or_404(Reply, id=pk)

    if request.method == 'POST':
        reply.delete()
        messages.success(request, ("پاسخ شما حذف شد."))
        return redirect('episode', comic_id=reply.comment.episode.comic.id, episode_number=reply.comment.episode.episode_number)

    return redirect('episode', comic_id=reply.comment.episode.comic.id, episode_number=reply.comment.episode.episode_number)


def edit_reply(request, pk):
    reply = get_object_or_404(Reply, id=pk)

    if request.method == 'POST':
        body = request.POST.get('body')
        if body:
            reply.body = body
            reply.save()
            return JsonResponse({'success': True, 'new_body': reply.body})
    return JsonResponse({'success': False})



# views.py
from django.shortcuts import get_object_or_404, redirect
from django.contrib import messages
from .models import ReplyReport, Reply

@login_required
def report_reply(request, pk):
    reply = get_object_or_404(Reply, id=pk)

    if request.method == 'POST':
        try:
            # Parse the JSON body
            data = json.loads(request.body)
            reason = data.get('reason')

            # Check if reason is provided
            if not reason:
                return JsonResponse({'success': False, 'error': 'Reason is required.'}, status=400)

            # Create and save the report
            report = ReplyReport(reply=reply, user=request.user, reason=reason)
            report.save()

            return JsonResponse({'success': True})

        except json.JSONDecodeError:
            return JsonResponse({'success': False, 'error': 'Invalid JSON'}, status=400)

    return JsonResponse({'success': False}, status=400)



def like_reply(request, reply_id):
    if request.user.is_authenticated:
        reply = get_object_or_404(Reply, id=reply_id)
        if reply.author == request.user:
            return JsonResponse({'error': 'شما نمیتوانید به پاسخ خود واکنش دهید.'}, status=403)

        if request.user in reply.likes.all():
            reply.likes.remove(request.user)
            liked = False
        else:
            reply.likes.add(request.user)
            liked = True
            if request.user in reply.dislikes.all():
                reply.dislikes.remove(request.user)  # Remove dislike if it exists
        
        return JsonResponse({
            'liked': liked,
            'likes_count': reply.likes.count(),
            'dislikes_count': reply.dislikes.count()
        })

    return JsonResponse({'error': 'User not authenticated'}, status=403)

def dislike_reply(request, reply_id):
    if request.user.is_authenticated:
        reply = get_object_or_404(Reply, id=reply_id)
        if reply.author == request.user:
            return JsonResponse({'error': 'شما نمیتوانید به پاسخ خود واکنش دهید.'}, status=403)

        if request.user in reply.dislikes.all():
            reply.dislikes.remove(request.user)
            disliked = False
        else:
            reply.dislikes.add(request.user)
            disliked = True
            if request.user in reply.likes.all():
                reply.likes.remove(request.user)  # Remove like if it exists
        
        return JsonResponse({
            'disliked': disliked,
            'likes_count': reply.likes.count(),
            'dislikes_count': reply.dislikes.count()
        })

    return JsonResponse({'error': 'User not authenticated'}, status=403)









def load_replies(request, comment_id):
    try:
        comment = get_object_or_404(Comment, id=comment_id)
        replies = comment.replies.all()
        paginator = Paginator(replies, 10)  # Show 10 replies per page


        # Get the page number from the request
        page_number = request.GET.get('page', 1)
        page_number = int(page_number)

        # Get the paginated replies
        page_obj = paginator.get_page(page_number)

        persian_months = [
            "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
            "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
        ]

        replies_data = []
        for reply in page_obj:
            if reply.created:
                jalali_date = jdate.fromgregorian(date=reply.created)
                month_name = persian_months[jalali_date.month - 1]
                jalali_created = f"{jalali_date.day} {month_name} {jalali_date.year}"
            else:
                jalali_created = "تاریخی ثبت نشده است"

            replies_data.append({
                'id': reply.id,
                'username': reply.author.username,
                'body': reply.body,
                'created': jalali_created,  # Use the formatted Jalali date
                'likes_count': reply.likes.count(),
                'dislikes_count': reply.dislikes.count(),
                'user_liked': request.user in reply.likes.all(),
                'user_disliked': request.user in reply.dislikes.all(),
                'author_id': reply.author.id,
            })

        return JsonResponse({
            'replies': replies_data,
            'has_next': page_obj.has_next(),
            'total_replies': replies.count(),  # Send total count of replies
        })
    except Exception as e:
        print(f"Error in load_replies: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)






def job_detail(request, job_id):
    job = Job.objects.get(id=job_id)
    
    if request.method == 'POST':
        form = TestUploadForm(request.POST, request.FILES)
        if form.is_valid():
            # Handle the uploaded file
            uploaded_file = request.FILES['test_file']
            # Save the file or send it to admin
            # You can implement your logic here
            return redirect('success')  # Redirect to a success page
    else:
        form = TestUploadForm()

    return render(request, 'job_detail.html', {'job': job, 'form': form})







def comments(request, comic_id, episode_number, page_number=1):
    # Check if the user is on a mobile device
    user_agent = request.META.get('HTTP_USER_AGENT', '')
    is_mobile = 'Mobile' in user_agent or 'Android' in user_agent or 'iPhone' in user_agent

    # Redirect to episode.html if the user is not on a mobile device
    if not is_mobile:
        return redirect('episode', comic_id=comic_id, episode_number=episode_number)

    commentform = CommentCreatForm()
    episode = get_object_or_404(Episode, episode_number=episode_number, comic_id=comic_id)
    comments = Comment.objects.filter(episode=episode)
    total_comments = comments.count()
    comic = episode.comic  # Assuming Episode has a foreign key to Comic


    # Pagination for comments
    paginator = Paginator(comments, 10)  # Show 10 comments per page
    page_obj = paginator.get_page(page_number)

    # Prepare Jalali date for comments and replies
    persian_months = [
        "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
        "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
    ]
    
    for comment in page_obj:
        # Process comment date
        if comment.created:
            jalali_date = jdate.fromgregorian(date=comment.created)
            month_name = persian_months[jalali_date.month - 1]
            comment.jalali_created = f"{jalali_date.day} {month_name} {jalali_date.year}"
        else:
            comment.jalali_created = None

        # Fetch replies for the comment with pagination
        replies = comment.replies.all()  # Assuming you have a related_name='replies' in your Reply model
        paginator_replies = Paginator(replies, 10)  # Show 10 replies per page
        comment.replies_list = paginator_replies.get_page(1)  # Get the first page of replies

        # Process replies dates
        for reply in comment.replies_list:
            if reply.created:
                jalali_date = jdate.fromgregorian(date=reply.created)
                month_name = persian_months[jalali_date.month - 1]
                reply.jalali_created = f"{jalali_date.day} {month_name} {jalali_date.year}"
            else:
                reply.jalali_created = None

        # Attach total replies count to the comment
        comment.total_replies = replies.count()  # Total replies for the comment

    return render(request, 'mobile_templates/mobile_comments.html', {
        'episode': episode,
        'comments': page_obj,
        'total_comments': total_comments,
        'commentform': commentform,
        'comic': comic,  # Add comic to the context
        'has_next': page_obj.has_next(),
    })
