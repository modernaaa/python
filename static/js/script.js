
document.addEventListener('DOMContentLoaded', function() {
    // Main comment form elements
    const mainCommentInput = document.getElementById('commentInput'); // Original comment input
    const mainSubmitButton = document.getElementById('submitButton'); // Original submit button

    const commentForm = document.getElementById('commentForm');
    const commentsSection = document.getElementById('comments-container');

    // Reply comment form elements
    const replyCommentInputs = document.querySelectorAll('.comment_form_folder_reply textarea'); // Select all reply textareas
    const replySubmitButtons = document.querySelectorAll('.comment_form_folder_reply .button_form'); // Select all reply buttons

    // Function to update button state for main comment form
    function updateMainCommentButtonState() {
        if (mainCommentInput.value.trim() !== '') {
            mainSubmitButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
            mainSubmitButton.classList.remove('disabled'); // Remove disabled class
            mainSubmitButton.style.cursor = 'pointer'; // Change cursor to pointer
        } else {
            mainSubmitButton.style.backgroundColor = '#e0e0e0'; // Change back to default
            mainSubmitButton.classList.add('disabled'); // Add disabled class
            mainSubmitButton.style.cursor = 'not-allowed'; // Change cursor to not-allowed
        }
    }

    // Function to update button state for reply forms
    function updateReplyButtonState(replyInput, replyButton) {
        if (replyInput.value.trim() !== '') {
            replyButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
            replyButton.classList.remove('disabled'); // Remove disabled class
            replyButton.style.cursor = 'pointer'; // Change cursor to pointer
        } else {
            replyButton.style.backgroundColor = '#e0e0e0'; // Change back to default
            replyButton.classList.add('disabled'); // Add disabled class
            replyButton.style.cursor = 'not-allowed'; // Change cursor to not-allowed
        }
    }

    // Initial check on page load for the main comment form
    updateMainCommentButtonState();

    // Add input event listener for the main comment form
    mainCommentInput.addEventListener('input', updateMainCommentButtonState);

    // Prevent form submission on Enter key press for the main comment form
    mainCommentInput.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            event.preventDefault(); // Prevent form submission
            const start = this.selectionStart;
            const end = this.selectionEnd;
            this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
            this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
        }
    });




    commentForm.addEventListener('submit', function(event) {
        event.preventDefault(); // Prevent the default form submission
        const formData = new FormData(commentForm); // Create a FormData object from the form
    
        fetch(commentForm.action, {
            method: 'POST',
            body: formData,
            headers: {
                'X-Requested-With': 'XMLHttpRequest' // Indicate that this is an AJAX request
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Clear the input field
                mainCommentInput.value = '';
                updateMainCommentButtonState();
                
    
                // Append the new comment to the comments section
                const csrfToken = getCookie('csrftoken');
                const likedClass = data.comment.user_liked ? 'liked' : '';
                const dislikedClass = data.comment.user_disliked ? 'disliked' : '';
                const repliesButtonLabel = data.comment.total_replies > 0 ? `${data.comment.total_replies} پاسخ` : 'پاسخ';
                const newComment = document.createElement('li');
                newComment.classList.add('comment_item');
                const repliesHtml = data.comment.replies_list.map(reply => {
                    const likedClassReply = data.reply.user_liked_reply ? 'liked' : '';
                    const dislikedClassReply = data.reply.user_disliked_reply ? 'disliked' : '';
                    return `
                        <li class="comment_item comment_item_replied">
                            <div class="comment_item_cont">
                                <svg class="wcc_BottomLeftCornerIcon__root wcc_CommentItem__corner" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="7" height="7" fill="none"><path d="M1 0.5V7.5H8" stroke="currentColor"></path></svg>
                                    <div class="comment_item_header">
                                        <div class="comment_item_header_username">
                                        <span class="comment_item_header_name">${data.reply.username}</span>
                                        </div>
                                        <time class="comment_item_header_created">${data.reply.created || "تاریخی ثبت نشده است"}</time>
                                    </div>

                            <button class="comment_menu" onclick="toggleMenu(event)">
                                <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                    <circle cx="1" cy="5.5" r="1"></circle>
                                    <circle cx="1" cy="10.5" r="1"></circle>
                                    <circle cx="1" cy="15.5" r="1"></circle>
                                </svg>
                            </button>
                            <div class="dropdown_menu" style="display: none;">
                                <button class="edit_option" onclick="toggleEdit(event)">ویرایش</button>
                                <form action="/delete_reply/${data.reply.id}/" method="POST">
                                    <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}">
                                    <button type="button" class="delete_option" onclick="confirmDelete(event)">حذف</button>
                                </form>
                                <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                            </div>

                    <div class="comment_body">
                        <div class="comment_tx_cont">
                            <p class="tx_cont">
                            <span class="comment_text">${data.reply.body}</span>
                            </p>
                    <form class="comment_form_folder edit_form edit_form_reply" style="display: none;" method="POST" action="/reply/${data.reply.id}/edit/" onsubmit="return submitEdit(event, this);">
                <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                <div class="form_group">
                <textarea id="editCommentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500">${data.reply.body}</textarea>
                    <div class="button_group">
                        <button type="button" class="button_cancle_form" onclick="cancelEdit(event)">
                            <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="34" height="34" viewBox="0 0 122.881 122.88" enable-background="new 0 0 122.881 122.88" xml:space="preserve" fill="currentColor"><g><path fill-rule="evenodd" clip-rule="evenodd" d="M61.44,0c33.933,0,61.441,27.507,61.441,61.439 c0,33.933-27.508,61.44-61.441,61.44C27.508,122.88,0,95.372,0,61.439C0,27.507,27.508,0,61.44,0L61.44,0z M81.719,36.226 c1.363-1.363,3.572-1.363,4.936,0c1.363,1.363,1.363,3.573,0,4.936L66.375,61.439l20.279,20.278c1.363,1.363,1.363,3.573,0,4.937 c-1.363,1.362-3.572,1.362-4.936,0L61.44,66.376L41.162,86.654c-1.362,1.362-3.573,1.362-4.936,0c-1.363-1.363-1.363-3.573,0-4.937 l20.278-20.278L36.226,41.162c-1.363-1.363-1.363-3.573,0-4.936c1.363-1.363,3.573-1.363,4.936,0L61.44,56.504L81.719,36.226 L81.719,36.226z"/></g></svg>
                        </button>
                        <button type="submit" id="submitEditButton" class="button_form">
                                <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="18" height="18">
                                <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                            </svg>
                        </button>
                    </div>
                </div>
                    </form>
                        </div>
                    </div>
                        <div class="comment_item_action">
                            <div class="comment_reaction">
                                <button class="reply_like ${likedClassReply}" data-reply-id="${data.reply.id}">
                                        <svg class="wcc_UpvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.reply.likes_count}
                                </button>
                                <button class="reply_dislike ${dislikedClassReply}" data-reply-id="${data.reply.id}">
                                        <svg class="wcc_DownvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.reply.dislikes_count}
                                </button>
                            </div>
                        </div>
                            </div>
                        </li>`;
                    }).join('');
                newComment.innerHTML = `
                <div class="comment_item_cont">
                    <div class="comment_item_header">
                    <div class="comment_item_header_username">
                    <span class="comment_item_header_name">${data.comment.author}</span>
                    </div>
                    <time class="comment_item_header_created">${data.comment.created || "تاریخی ثبت نشده است"}</time>
                    </div>
                    <button class="comment_menu" onclick="toggleMenu(event)">
                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                            <circle cx="1" cy="5.5" r="1"></circle>
                            <circle cx="1" cy="10.5" r="1"></circle>
                            <circle cx="1" cy="15.5" r="1"></circle>
                        </svg>
                    </button>
                    <div class="dropdown_menu" style="display: none;">
                        <button class="edit_option" onclick="toggleEdit(event)">ویرایش</button>
                        <form action="/comic/${comic_id}/delete_comment/${data.comment.id}/" method="POST">
                            <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                            <button type="button" class="delete_option" onclick="confirmDelete(event, ${comic_id}, ${data.comment.id})">حذف</button>
                        </form>
                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                    </div>
                    <div class="comment_body">
                    <div class="comment_tx_cont">
                    <p class="tx_cont">
                    <span class="comment_text">${data.comment.body}</span>
                    </p>
                <form class="comment_form_folder edit_form" style="display: none;" method="POST" action="/comic/${comic_id}/comment/${data.comment.id}/edit/" onsubmit="return submitEdit(event, this);">
                    <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                    <div class="form_group">
                    <textarea id="editCommentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500">${data.comment.body}</textarea>
                        <div class="button_group">
                            <button type="button" class="button_cancle_form" onclick="cancelEdit(event)">
                                <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="34" height="34" viewBox="0 0 122.881 122.88" enable-background="new 0 0 122.881 122.88" xml:space="preserve" fill="currentColor"><g><path fill-rule="evenodd" clip-rule="evenodd" d="M61.44,0c33.933,0,61.441,27.507,61.441,61.439 c0,33.933-27.508,61.44-61.441,61.44C27.508,122.88,0,95.372,0,61.439C0,27.507,27.508,0,61.44,0L61.44,0z M81.719,36.226 c1.363-1.363,3.572-1.363,4.936,0c1.363,1.363,1.363,3.573,0,4.936L66.375,61.439l20.279,20.278c1.363,1.363,1.363,3.573,0,4.937 c-1.363,1.362-3.572,1.362-4.936,0L61.44,66.376L41.162,86.654c-1.362,1.362-3.573,1.362-4.936,0c-1.363-1.363-1.363-3.573,0-4.937 l20.278-20.278L36.226,41.162c-1.363-1.363-1.363-3.573,0-4.936c1.363-1.363,3.573-1.363,4.936,0L61.44,56.504L81.719,36.226 L81.719,36.226z"/></g></svg>
                            </button>
                            <button type="submit" id="submitEditButton" class="button_form">
                                    <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="18" height="18">
                                    <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                </form>
                    </div>
                    </div>
                    <div class="comment_item_action">
                        <button class="reply_folder" onclick="toggleReplies(event, '${data.comment.id}')">${repliesButtonLabel}</button>
                        <div class="comment_reaction">
                            <button class="comment_like ${likedClass}" data-comment-id="${data.comment.id}">
                                    <svg class="wcc_UpvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.comment.likes_count}
                            </button>
                            <button class="comment_dislike ${dislikedClass}" data-comment-id="${data.comment.id}">
                                    <svg class="wcc_DownvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.comment.dislikes_count}
                            </button>
                        </div>
                        </div>
                        <div class="reply" id="replies-${data.comment.id}" style="display: none;">
                            <ul class="comment_list" id="reply-list-${data.comment.id}">
                            ${repliesHtml}
                            </ul>
                                   <div class="comment_more comment_more_reply">
                        ${data.comment.total_replies > 10 ? `
                            <button class="more" data-comment-id="${data.comment.id}" data-offset="10">
                                <span>بیشتر</span>
                                <svg class="comment_more_ico" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 11" fill="#999999">
                                    <path fill-rule="evenodd" clip-rule="evenodd" d="M4.99996 6.74232L1.25764 3L0.416626 3.84102L4.99996 8.42435L9.58329 3.84102L8.74228 3L4.99996 6.74232Z"></path>
                                </svg>
                            </button>
                        ` : ``}
                                   </div>
                                        <div class="comment_form_folder comment_form_folder_reply">
                                        <svg class="wcc_BottomLeftCornerIcon__root wcc_Editor__bottomLeftCornerIcon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="7" height="7" fill="none"><path d="M1 0.5V7.5H8" stroke="currentColor"></path></svg>

                                        <form method="POST" action="/reply_sent/${data.comment.id}/" autocomplete="off">
                                            <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                                                    <div class="form_group">
                                                        <textarea id="commentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500"></textarea>
                                                        <button type="submit" id="submitButton" class="button_form">
                                                            <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="18" height="18">
                                                                <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                                                            </svg>
                                                        </button>
                                                    </div>
                                        </form>

                                    </div>
                                    <div class="reply_unfold">
                                        <button class="unfold" onclick="toggleReplies(event, '${data.comment.id}')">
                                            نمایش کمتر<svg class="comment_less_ico" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 7" fill="none" aria-hidden="true"><path d="M10.5 6L5.5 1L0.5 6" stroke-width="1.2"></path></svg>
                                        </button>
                                    </div>
                    </div>
                </div>
                `;
            // Insert the new comment at the start of the comments section
            commentsSection.insertBefore(newComment, commentsSection.firstChild);
            setupLikeDislikeButtons(newComment);
            const replyForm = newComment.querySelector('.comment_form_folder_reply form');
            setupReplyListeners(replyForm, data.comment.id);
            setupEditFormListeners(repliesHtml.querySelector('.edit_form_reply'));
            setupReplyButtons();

            } else {
                // Handle errors
                console.error('Error:', data.errors);
            }
        })
        .catch(error => {
            console.error('Error:', error);
        });
    
        function showError(message) {
            alert(message); // Display the error message to the user
        }




        function setupReplyListeners(replyForm, commentId) {
            const replyInput = replyForm.querySelector('textarea[name="body"]');
            const replyButton = replyForm.querySelector('button[type="submit"]');
        
            replyInput.addEventListener('input', function () {
                updateReplyButtonState(replyInput, replyButton);
            });
        
            replyForm.addEventListener('submit', function (event) {
                event.preventDefault(); // Prevent default form submission
                const formData = new FormData(replyForm);
                fetch(replyForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest' // Indicate AJAX request
                    }
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        replyInput.value = ''; // Clear input
                        updateReplyButtonState(replyInput, replyButton);
                        const csrfToken = getCookie('csrftoken');
                        const likedClassReply = data.reply.user_liked_reply ? 'liked' : '';
                        const dislikedClassReply = data.reply.user_disliked_reply ? 'disliked' : '';
                        const isReplyAuthor = data.reply.is_author;
                        // Create a new reply element
                        const newReply = document.createElement('li');
                        newReply.classList.add('comment_item', 'comment_item_replied');
                        newReply.innerHTML = `
                            <div class="comment_item_cont">
                            <svg class="wcc_BottomLeftCornerIcon__root wcc_CommentItem__corner" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="7" height="7" fill="none"><path d="M1 0.5V7.5H8" stroke="currentColor"></path></svg>
                                <div class="comment_item_header">
                                    <div class="comment_item_header_username">
                                        <span class="comment_item_header_name">${data.reply.username}</span>
                                    </div>
                                    <time class="comment_item_header_created">${data.reply.created}</time>
                                </div>
                                    ${isReplyAuthor ? `
                                    <button class="comment_menu" onclick="toggleMenu(event)">
                                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                            <circle cx="1" cy="5.5" r="1"></circle>
                                            <circle cx="1" cy="10.5" r="1"></circle>
                                            <circle cx="1" cy="15.5" r="1"></circle>
                                        </svg>
                                    </button>
                                    <div class="dropdown_menu" style="display: none;">
                                        <button class="edit_option" onclick="toggleEdit(event)">ویرایش</button>
                                    <form action="/delete_reply/${data.reply.id}/" method="POST" class="delete-reply-form">
                                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}">
                                        <button type="button" class="delete_option" onclick="confirmDeleteReply(event, '${data.comic_id}', '${data.reply.id}')">حذف</button>
                                    </form>
                                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                    </div>
                                    ` : `
                                    <button class="comment_menu" onclick="toggleMenu(event)">
                                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                            <circle cx="1" cy="5.5" r="1"></circle>
                                            <circle cx="1" cy="10.5" r="1"></circle>
                                            <circle cx="1" cy="15.5" r="1"></circle>
                                        </svg>
                                    </button>
                                    <div class="dropdown_menu" style="display: none;">
                                        <button class="report_option" onclick="openReportModal(event, '${data.reply.id}', 'reply')">گزارش</button>
                                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                    </div>
                            `}
                           
                            <div class="comment_body">
                                <div class="comment_tx_cont">
                                    <p class="tx_cont">
                                    <span class="comment_text">${data.reply.body}</span>
                                    </p>
                            <form class="comment_form_folder edit_form edit_form_reply" style="display: none;" method="POST" action="/reply/${data.reply.id}/edit/" onsubmit="return submitEdit(event, this);">
                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                        <div class="form_group">
                        <textarea id="editCommentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500">${data.reply.body}</textarea>
                            <div class="button_group">
                                <button type="button" class="button_cancle_form" onclick="cancelEdit(event)">
                                    <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="34" height="34" viewBox="0 0 122.881 122.88" enable-background="new 0 0 122.881 122.88" xml:space="preserve" fill="currentColor"><g><path fill-rule="evenodd" clip-rule="evenodd" d="M61.44,0c33.933,0,61.441,27.507,61.441,61.439 c0,33.933-27.508,61.44-61.441,61.44C27.508,122.88,0,95.372,0,61.439C0,27.507,27.508,0,61.44,0L61.44,0z M81.719,36.226 c1.363-1.363,3.572-1.363,4.936,0c1.363,1.363,1.363,3.573,0,4.936L66.375,61.439l20.279,20.278c1.363,1.363,1.363,3.573,0,4.937 c-1.363,1.362-3.572,1.362-4.936,0L61.44,66.376L41.162,86.654c-1.362,1.362-3.573,1.362-4.936,0c-1.363-1.363-1.363-3.573,0-4.937 l20.278-20.278L36.226,41.162c-1.363-1.363-1.363-3.573,0-4.936c1.363-1.363,3.573-1.363,4.936,0L61.44,56.504L81.719,36.226 L81.719,36.226z"/></g></svg>
                                </button>
                                <button type="submit" id="submitEditButton" class="button_form">
                                        <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="18" height="18">
                                        <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                            </form>
                                </div>
                            </div>
                                <div class="comment_item_action">
                                    <div class="comment_reaction">
                                        <button class="reply_like ${likedClassReply}" data-reply-id="${data.reply.id}">
                                                <svg class="wcc_UpvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.reply.likes_count}
                                        </button>
                                        <button class="reply_dislike ${dislikedClassReply}" data-reply-id="${data.reply.id}">
                                                <svg class="wcc_DownvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.reply.dislikes_count}
                                        </button>
                                    </div>
                                </div>
                                    </div>`;
        
                        // Find the reply list for the current comment
                        const replyList = document.getElementById(`reply-list-${commentId}`);
                        if (replyList) {
                            replyList.appendChild(newReply); // Append the new reply to the reply list
                        } else {
                            console.error(`Reply list with ID reply-list-${commentId} not found.`);
                        }
                    } else {
                        alert('Error submitting reply: ' + data.errors.join(', '));
                    }
                })
                .catch(error => {
                    console.error('There was a problem with the fetch operation:', error);
                });
            });
        }
        




        function setupLikeDislikeButtons(commentElement) {
            const likeButton = commentElement.querySelector('.comment_like');
            const dislikeButton = commentElement.querySelector('.comment_dislike');
        
            console.log('Setting up buttons for:', commentElement);
            console.log('Like Button:', likeButton);
            console.log('Dislike Button:', dislikeButton);
        
            if (likeButton) {
                likeButton.addEventListener('click', function() {
                    showError('شما نمیتوانید به دیدگاه خود واکنش دهید.');
                });
            } else {
                console.warn('Like button not found!');
            }
        
            if (dislikeButton) {
                dislikeButton.addEventListener('click', function() {
                    showError('شما نمیتوانید به دیدگاه خود واکنش دهید.');
                });
            } else {
                console.warn('Dislike button not found!');
            }
        }
        function setupEditFormListeners() {
            const editForms = document.querySelectorAll('.edit_form');
            editForms.forEach(form => {
                const editInput = form.querySelector('textarea[name="body"]'); // Get the textarea field in the edit form
                const editSubmitButton = form.querySelector('#submitEditButton'); // Get the submit button in the edit form
        
                // Function to update button state for edit form
                function updateEditButtonState() {
                    if (editInput.value.trim() !== '') {
                        editSubmitButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                        editSubmitButton.classList.remove('disabled'); // Remove disabled class
                    } else {
                        editSubmitButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                        editSubmitButton.classList.add('disabled'); // Add disabled class
                    }
                }
        
                // Initial check on page load for edit form
                updateEditButtonState();
        
                // Add input event listener for edit form
                editInput.addEventListener('input', updateEditButtonState);
        
                // Prevent form submission on Enter key press for edit form
                editInput.addEventListener('keydown', function(event) {
                    if (event.key === 'Enter') {
                        event.preventDefault(); // Prevent form submission
                        // Insert a line break
                        const start = this.selectionStart;
                        const end = this.selectionEnd;
                        this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                        this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
                    }
                });
            });
        }

        function setupReplyButtons() {
            const mainCommentInput = document.getElementById('commentInput'); // Original comment input
            const mainSubmitButton = document.getElementById('submitButton'); // Original submit button
        
            // Reply comment form elements
            const replyCommentInputs = document.querySelectorAll('.comment_form_folder_reply textarea'); // Select all reply textareas
            const replySubmitButtons = document.querySelectorAll('.comment_form_folder_reply .button_form'); // Select all reply buttons
        
            // Function to update button state for main comment form
            function updateMainCommentButtonState() {
                if (mainCommentInput.value.trim() !== '') {
                    mainSubmitButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                    mainSubmitButton.classList.remove('disabled'); // Remove disabled class
                    mainSubmitButton.style.cursor = 'pointer'; // Change cursor to pointer
                } else {
                    mainSubmitButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                    mainSubmitButton.classList.add('disabled'); // Add disabled class
                    mainSubmitButton.style.cursor = 'not-allowed'; // Change cursor to not-allowed
                }
            }
        
            // Function to update button state for reply forms
            function updateReplyButtonState(replyInput, replyButton) {
                if (replyInput.value.trim() !== '') {
                    replyButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                    replyButton.classList.remove('disabled'); // Remove disabled class
                    replyButton.style.cursor = 'pointer'; // Change cursor to pointer
                } else {
                    replyButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                    replyButton.classList.add('disabled'); // Add disabled class
                    replyButton.style.cursor = 'not-allowed'; // Change cursor to not-allowed
                }
            }
        
            // Initial check on page load for the main comment form
            updateMainCommentButtonState();
        
            // Add input event listener for the main comment form
            mainCommentInput.addEventListener('input', updateMainCommentButtonState);
        
            // Prevent form submission on Enter key press for the main comment form
            mainCommentInput.addEventListener('keydown', function(event) {
                if (event.key === 'Enter') {
                    event.preventDefault(); // Prevent form submission
                    const start = this.selectionStart;
                    const end = this.selectionEnd;
                    this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                    this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
                }
            });
        
            // Add input event listeners for each reply form textarea and button pair
            replyCommentInputs.forEach((replyInput, index) => {
                const replyButton = replySubmitButtons[index];
                
                updateReplyButtonState(replyInput, replyButton); // Initial check
        
                replyInput.addEventListener('input', function() {
                    updateReplyButtonState(replyInput, replyButton);
                });
        
                // Prevent form submission on Enter key press for reply forms
                replyInput.addEventListener('keydown', function(event) {
                    if (event.key === 'Enter') {
                        event.preventDefault(); // Prevent form submission
                        const start = this.selectionStart;
                        const end = this.selectionEnd;
                        this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                        this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
                    }
                });
            });    
        }
    
        function getCookie(name) {
            let cookieValue = null;
            if (document.cookie && document.cookie !== '') {
                const cookies = document.cookie.split(';');
                for (let i = 0; i < cookies.length; i++) {
                    const cookie = cookies[i].trim();
                    if (cookie.substring(0, name.length + 1) === (name + '=')) {
                        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                        break;
                    }
                }
            }
            return cookieValue;
        }
    });
    
    const replyForms = document.querySelectorAll('.comment_form_folder_reply form');
    replyForms.forEach(replyForm => {
        const replyInput = replyForm.querySelector('textarea[name="body"]');
        const replyButton = replyForm.querySelector('button[type="submit"]');
    
        // Update button state on input
        replyInput.addEventListener('input', function() {
            updateReplyButtonState(replyInput, replyButton);
        });
    
        replyForm.addEventListener('submit', function(event) {
            event.preventDefault(); // Prevent the default form submission
            const formData = new FormData(replyForm);
        
            fetch(replyForm.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest' // Indicate that this is an AJAX request
                }
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    // Clear the input field and reset button state
                    replyInput.value = '';
                    updateReplyButtonState(replyInput, replyButton);
    
                    // Append the new reply to the corresponding comment
                    const csrfToken = getCookie('csrftoken');
                    const likedClassReply = data.reply.user_liked_reply ? 'liked' : '';
                    const dislikedClassReply = data.reply.user_disliked_reply ? 'disliked' : '';
                    const isReplyAuthor = data.reply.is_author;
                    const newReply = document.createElement('li');
                    newReply.classList.add('comment_item', 'comment_item_replied');
                    newReply.innerHTML =`
                            <div class="comment_item_cont">
                            <svg class="wcc_BottomLeftCornerIcon__root wcc_CommentItem__corner" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="7" height="7" fill="none"><path d="M1 0.5V7.5H8" stroke="currentColor"></path></svg>
                                <div class="comment_item_header">
                                    <div class="comment_item_header_username">
                                        <span class="comment_item_header_name">${data.reply.username}</span>
                                    </div>
                                    <time class="comment_item_header_created">${data.reply.created}</time>
                                </div>
                                    ${isReplyAuthor ? `
                                    <button class="comment_menu" onclick="toggleMenu(event)">
                                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                            <circle cx="1" cy="5.5" r="1"></circle>
                                            <circle cx="1" cy="10.5" r="1"></circle>
                                            <circle cx="1" cy="15.5" r="1"></circle>
                                        </svg>
                                    </button>
                                    <div class="dropdown_menu" style="display: none;">
                                        <button class="edit_option" onclick="toggleEdit(event)">ویرایش</button>
                                    <form action="/delete_reply/${data.reply.id}/" method="POST" class="delete-reply-form">
                                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}">
                                        <button type="button" class="delete_option" onclick="confirmDeleteReply(event, '${data.comic_id}', '${data.reply.id}')">حذف</button>
                                    </form>
                                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                    </div>
                                    ` : `
                                    <button class="comment_menu" onclick="toggleMenu(event)">
                                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                            <circle cx="1" cy="5.5" r="1"></circle>
                                            <circle cx="1" cy="10.5" r="1"></circle>
                                            <circle cx="1" cy="15.5" r="1"></circle>
                                        </svg>
                                    </button>
                                    <div class="dropdown_menu" style="display: none;">
                                        <button class="report_option" onclick="openReportModal(event, '${data.reply.id}', 'reply')">گزارش</button>
                                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                    </div>
                            `}
                           
                            <div class="comment_body">
                                <div class="comment_tx_cont">
                                    <p class="tx_cont">
                                    <span class="comment_text">${data.reply.body}</span>
                                    </p>
                            <form class="comment_form_folder edit_form edit_form_reply" style="display: none;" method="POST" action="/reply/${data.reply.id}/edit/" onsubmit="return submitEdit(event, this);">
                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                        <div class="form_group">
                        <textarea id="editCommentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500">${data.reply.body}</textarea>
                            <div class="button_group">
                                <button type="button" class="button_cancle_form" onclick="cancelEdit(event)">
                                    <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="34" height="34" viewBox="0 0 122.881 122.88" enable-background="new 0 0 122.881 122.88" xml:space="preserve" fill="currentColor"><g><path fill-rule="evenodd" clip-rule="evenodd" d="M61.44,0c33.933,0,61.441,27.507,61.441,61.439 c0,33.933-27.508,61.44-61.441,61.44C27.508,122.88,0,95.372,0,61.439C0,27.507,27.508,0,61.44,0L61.44,0z M81.719,36.226 c1.363-1.363,3.572-1.363,4.936,0c1.363,1.363,1.363,3.573,0,4.936L66.375,61.439l20.279,20.278c1.363,1.363,1.363,3.573,0,4.937 c-1.363,1.362-3.572,1.362-4.936,0L61.44,66.376L41.162,86.654c-1.362,1.362-3.573,1.362-4.936,0c-1.363-1.363-1.363-3.573,0-4.937 l20.278-20.278L36.226,41.162c-1.363-1.363-1.363-3.573,0-4.936c1.363-1.363,3.573-1.363,4.936,0L61.44,56.504L81.719,36.226 L81.719,36.226z"/></g></svg>
                                </button>
                                <button type="submit" id="submitEditButton" class="button_form">
                                        <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="18" height="18">
                                        <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                            </form>
                                </div>
                            </div>
                                <div class="comment_item_action">
                                    <div class="comment_reaction">
                                        <button class="reply_like ${likedClassReply}" data-reply-id="${data.reply.id}">
                                                <svg class="wcc_UpvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.reply.likes_count}
                                        </button>
                                        <button class="reply_dislike ${dislikedClassReply}" data-reply-id="${data.reply.id}">
                                                <svg class="wcc_DownvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.reply.dislikes_count}
                                        </button>
                                    </div>
                                </div>
                                    </div>`;
                    setupEditFormListeners();
                    const replyList = document.getElementById(`reply-list-${data.comment.id}`);

                    if (replyList) {
                        replyList.appendChild(newReply);
                    }
                } else {
                    console.error(data.errors);
                    alert('Error submitting reply: ' + data.errors.join(', '));
                }
                // setupReplyLikeDislikeButtons();
            })
            .catch(error => {
                console.error('There was a problem with the fetch operation:', error);
            });
        });


        
    // Initial state update
    updateReplyButtonState(replyInput, replyButton);


// function setupReplyLikeDislikeButtons() {
//     const likeButtons = document.querySelectorAll('.reply_like');
//     const dislikeButtons = document.querySelectorAll('.reply_dislike');

//     likeButtons.forEach(button => {
//         button.removeEventListener('click', handleLikeReply); // Remove previous listeners
//         button.addEventListener('click', handleLikeReply);
//     });

//     dislikeButtons.forEach(button => {
//         button.removeEventListener('click', handleDislikeReply); // Remove previous listeners
//         button.addEventListener('click', handleDislikeReply);
//     });
// }

// function handleLikeReply(event) {
//     event.preventDefault(); // Prevent default action for the button
//     handleError('شما نمیتوانید به پاسخ خود واکنش دهید.'); // Display the message
// }

// function handleDislikeReply(event) {
//     event.preventDefault(); // Prevent default action for the button
//     handleError('شما نمیتوانید به پاسخ خود واکنش دهید.'); // Display the message
// }

// function handleError(error) {
//     alert(error); // Display the error message
// }

    
    
    function setupEditFormListeners() {
        const editForms = document.querySelectorAll('.edit_form');
        editForms.forEach(form => {
            const editInput = form.querySelector('textarea[name="body"]'); // Get the textarea field in the edit form
            const editSubmitButton = form.querySelector('#submitEditButton'); // Get the submit button in the edit form
    
            // Function to update button state for edit form
            function updateEditButtonState() {
                if (editInput.value.trim() !== '') {
                    editSubmitButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                    editSubmitButton.classList.remove('disabled'); // Remove disabled class
                } else {
                    editSubmitButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                    editSubmitButton.classList.add('disabled'); // Add disabled class
                }
            }
    
            // Initial check on page load for edit form
            updateEditButtonState();
    
            // Add input event listener for edit form
            editInput.addEventListener('input', updateEditButtonState);
    
            // Prevent form submission on Enter key press for edit form
            editInput.addEventListener('keydown', function(event) {
                if (event.key === 'Enter') {
                    event.preventDefault(); // Prevent form submission
                    // Insert a line break
                    const start = this.selectionStart;
                    const end = this.selectionEnd;
                    this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                    this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
                }
            });
        });
    }

        function getCookie(name) {
            let cookieValue = null;
            if (document.cookie && document.cookie !== '') {
                const cookies = document.cookie.split(';');
                for (let i = 0; i < cookies.length; i++) {
                    const cookie = cookies[i].trim();
                    if (cookie.substring(0, name.length + 1) === (name + '=')) {
                        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                        break;
                    }
                }
            }
            return cookieValue;
        }
    });
    




    // Add input event listeners for each reply form textarea and button pair
    replyCommentInputs.forEach((replyInput, index) => {
        const replyButton = replySubmitButtons[index];
        
        updateReplyButtonState(replyInput, replyButton); // Initial check

        replyInput.addEventListener('input', function() {
            updateReplyButtonState(replyInput, replyButton);
        });

        // Prevent form submission on Enter key press for reply forms
        replyInput.addEventListener('keydown', function(event) {
            if (event.key === 'Enter') {
                event.preventDefault(); // Prevent form submission
                const start = this.selectionStart;
                const end = this.selectionEnd;
                this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
            }
        });
    });

    // Handle edit forms
    const editForms = document.querySelectorAll('.edit_form');
    editForms.forEach(form => {
        const editInput = form.querySelector('textarea[name="body"]'); // Get the textarea field in the edit form
        const editSubmitButton = form.querySelector('#submitEditButton'); // Get the submit button in the edit form

        // Function to update button state for edit form
        function updateEditButtonState() {
            if (editInput.value.trim() !== '') {
                editSubmitButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                editSubmitButton.classList.remove('disabled'); // Remove disabled class
            } else {
                editSubmitButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                editSubmitButton.classList.add('disabled'); // Add disabled class
            }
        }

        // Initial check on page load for edit form
        updateEditButtonState();

        // Add input event listener for edit form
        editInput.addEventListener('input', updateEditButtonState);

        // Prevent form submission on Enter key press for edit form
        editInput.addEventListener('keydown', function(event) {
            if (event.key === 'Enter') {
                event.preventDefault(); // Prevent form submission
                // Insert a line break
                const start = this.selectionStart;
                const end = this.selectionEnd;
                this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
            }
        });
    });
});











function toggleMenu(event) {
    // Prevent the event from bubbling up to other elements
    event.stopPropagation();

    // Get the dropdown menu related to the clicked button
    const dropdown = event.target.closest('.comment_item_cont').querySelector('.dropdown_menu');

    // Check if the clicked dropdown is already open
    const isOpen = dropdown.classList.contains('show');

    // Close all dropdown menus
    const dropdowns = document.querySelectorAll('.dropdown_menu');
    dropdowns.forEach(dropdown => {
        dropdown.classList.remove('show');
        dropdown.style.display = 'none'; // Hide immediately after closing
    });

    // If the clicked dropdown was not open, open it
    if (!isOpen) {
        dropdown.style.display = 'block'; // Show immediately before applying animation
        setTimeout(() => {
            dropdown.classList.add('show'); // Add class for animation
        }, 10); // Slight delay to allow display to take effect
    }
}
function confirmDelete(event, comicId, commentId) {
    // Prevent the event from bubbling up to other elements
    event.stopPropagation();
    
    // Show a confirmation dialog
    const confirmation = confirm("آیا مطمئن هستید که می‌خواهید این دیدگاه را حذف کنید؟");

    if (confirmation) {
        // Construct the URL for the delete request
        const url = `/comic/${comicId}/delete_comment/${commentId}/`;

        // Send an AJAX request to delete the comment
        fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken') // Include CSRF token for security
            },
            body: JSON.stringify({}) // You can send additional data if needed
        })
        .then(response => {
            if (response.ok) {
                // Remove the comment from the DOM
                const commentElement = event.target.closest('.comment_item'); // Adjust selector as needed
                if (commentElement) {
                    commentElement.remove(); // Remove the comment element from the DOM
                }
                // No alert shown here
            } else {
                console.error("Error deleting comment:", response.statusText);
            }
        })
        .catch(error => {
            console.error('Error:', error);
        });
    }
}

function confirmDeleteReply(event, comicId, replyId) {
    // Prevent the event from bubbling up to other elements
    event.stopPropagation();

    // Show a confirmation dialog
    const confirmation = confirm("آیا مطمئن هستید که می‌خواهید این پاسخ را حذف کنید؟");

    if (confirmation) {
        // Construct the URL for the delete request
        const url = `/delete_reply/${replyId}/`;

        // Send an AJAX request to delete the reply
        fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken') // Include CSRF token for security
            },
            body: JSON.stringify({}) // You can send additional data if needed
        })
        .then(response => {
            if (response.ok) {
                // Remove the reply from the DOM
                const replyElement = event.target.closest('.comment_item_replied'); // Adjust selector for replies
                if (replyElement) {
                    replyElement.remove(); // Remove the reply element from the DOM
                }
            } else {
                console.error("Error deleting reply:", response.statusText);
            }
        })
        .catch(error => {
            console.error('Error:', error);
        });
    }
}


// Function to get CSRF token from cookies
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}





// Ensure that clicking outside the dropdown closes it
document.addEventListener('click', function() {
    const dropdowns = document.querySelectorAll('.dropdown_menu');
    dropdowns.forEach(dropdown => {
        dropdown.classList.remove('show');
        dropdown.style.display = 'none'; // Hide immediately after closing
    });
});









function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

let currentCommentId = null;
let currentReplyId = null;

function openReportModal(event, id, type) {
    console.log(`Opening report modal for ${type} with ID: ${id}`); // Check what is being passed
    if (type === 'comment') {
        currentCommentId = id;
        currentReplyId = null; // Reset reply ID
    } else if (type === 'reply') {
        currentReplyId = id;
        currentCommentId = null; // Reset comment ID
    } else {
        console.error('Type is undefined'); // Log if type is undefined
    }
    const modal = document.getElementById('reportModal');
    modal.style.display = 'block';
}



function closeReportModal() {
    const modal = document.getElementById('reportModal');
    modal.style.display = 'none';
    currentCommentId = null;
    currentReplyId = null;
}

function submitReport() {
    const reason = document.getElementById('report_reason').value;

    if (!reason) {
        alert('دلیلی را انتخاب کنید.');
        return;
    }

    let reportUrl;
    if (currentCommentId) {
        reportUrl = `/report_comment/${currentCommentId}/`;
    } else if (currentReplyId) {
        reportUrl = `/report_reply/${currentReplyId}/`;
    } else {
        alert('No comment or reply selected for reporting.');
        return;
    }

    console.log('Submitting report:', { id: currentCommentId || currentReplyId, reason }); // Debugging info

    fetch(reportUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken'), // Ensure you have CSRF token handling
        },
        body: JSON.stringify({ reason: reason }), // Ensure this is correctly formatted
    })
    .then(response => {
        console.log('Response status:', response.status); // Debugging info
        if (response.redirected) {
            window.location.href = response.url; // Redirect if login is required
            return;
        }
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(data => {
        console.log('Response data:', data); // Debugging info
        if (data && data.success) {
            alert('گزارش شما با موفقیت ثبت شد.');
            closeReportModal();
        } else {
            alert('Failed to submit report.');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('An error occurred while submitting the report.');
    });
}











let originalCommentText; // Declare this variable at the top of your script
function toggleEdit(event) {
    event.stopPropagation();
    const commentItem = event.target.closest('.comment_item_cont');
    const editForm = commentItem.querySelector('.edit_form');
    const commentText = commentItem.querySelector('.comment_text');
    
    const isVisible = getComputedStyle(editForm).display === 'block';
    
    // Close dropdown
    const dropdown = commentItem.querySelector('.dropdown_menu');
    dropdown.classList.remove('show');
    dropdown.style.display = 'none';
    
    if (isVisible) {
        editForm.style.display = 'none';
        commentText.style.display = 'block';
    } else {
        originalCommentText = commentText.textContent;
        editForm.querySelector('textarea[name="body"]').value = originalCommentText;
        editForm.style.display = 'block';
        commentText.style.display = 'none';
    }
}


function submitEdit(event, form) {
    event.preventDefault(); // Prevent the default form submission

    const formData = new FormData(form);
    const url = form.action;

    fetch(url, {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest' // Indicate that this is an AJAX request
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Update the comment text with the new body
            const commentItem = form.closest('.comment_item_cont');
            const commentText = commentItem.querySelector('.comment_text');
            commentText.textContent = data.new_body; // Update the displayed comment
            commentText.style.display = 'block'; // Show the updated comment
            form.style.display = 'none'; // Hide the edit form
        } else {
            alert("Error updating comment."); // Handle error
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert("An error occurred while updating the comment.");
    });

    return false; // Prevent the form from submitting normally
}

function cancelEdit(event) {
    event.stopPropagation(); // Prevent event bubbling

    const commentItem = event.target.closest('.comment_item_cont');
    const editForm = commentItem.querySelector('.edit_form');
    const commentText = commentItem.querySelector('.comment_text');
    const editInput = editForm.querySelector('textarea[name="body"]'); // Get the textarea field in the edit form

    // Reset the input field and toggle visibility
    editInput.value = originalCommentText; // Reset to the original comment text
    editForm.style.display = 'none'; // Hide the edit form
    commentText.style.display = 'block'; // Show the comment text
}








document.addEventListener('DOMContentLoaded', function () {
    const commentsContainer = document.querySelector('.comment_reaction');

    if (commentsContainer) {
        commentsContainer.addEventListener('click', async function (event) {
            if (event.target.classList.contains('comment_like') || event.target.classList.contains('comment_dislike')) {
                event.stopPropagation(); // Prevent event bubbling

                const commentId = event.target.getAttribute('data-comment-id');
                const isLikeButton = event.target.classList.contains('comment_like');
                const action = isLikeButton ? 'like' : 'dislike';
                console.log(`${action.charAt(0).toUpperCase() + action.slice(1)} button clicked for comment ID: ${commentId}`);

                try {
                    const response = await fetch(`/comment/${action}/${commentId}/`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRFToken': getCookie('csrftoken'),
                        },
                    });

                    console.log(`Response received for ${action}: ${response.status} ${response.statusText}`);

                    if (!response.ok) {
                        const errorData = await response.json();
                        throw errorData.error;
                    }

                    const data = await response.json();
                    console.log(`${action.charAt(0).toUpperCase() + action.slice(1)} response data:`, data);
                    updateReaction(event.target, action, data); // Call reaction update function
                } catch (error) {
                  
                }
            }
        });
    }

    // Function to handle updates for like/dislike buttons
    function updateReaction(button, action, data) {
        const isLikeButton = action === 'like';

        button.classList.toggle(isLikeButton ? 'liked' : 'disliked', data[`${isLikeButton ? 'liked' : 'disliked'}`]);
        button.innerHTML = getReactionHtml(data, action);

        // Update the counterpart button state
        const counterpartAction = isLikeButton ? 'dislike' : 'like';
        const counterpartButton = document.querySelector(`.comment_${counterpartAction}[data-comment-id="${button.getAttribute('data-comment-id')}"]`);
        if (counterpartButton) {
            counterpartButton.classList.remove(counterpartAction === 'like' ? 'liked' : 'disliked');
            counterpartButton.innerHTML = getReactionHtml(data, counterpartAction);
        }
    }

    // Function to generate HTML for reaction buttons
    function getReactionHtml(data, action) {
        const { likes_count, dislikes_count } = data;
        const isLikeButton = action === 'like';
        const colorStyle = isLikeButton
            ? (data.liked ? 'rgb(144, 61, 216)' : '#bbbbbb')
            : (data.disliked ? 'rgb(144, 61, 216)' : '#bbbbbb');

        const svgIcon = isLikeButton
            ? `<svg class="wcc_UpvoteIcon__root" style="color: ${colorStyle};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>`
            : `<svg class="wcc_DownvoteIcon__root" style="color: ${colorStyle};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>`;

        return `${svgIcon}<span style="color: ${data[isLikeButton ? 'liked' : 'disliked'] ? 'rgb(144,61,216)' : ''};">
            ${isLikeButton ? likes_count : dislikes_count}
        </span>`;
    }

    // Function to handle errors
    function handleError(error) {
        console.error(`Error occurred: ${error}`);  // Log the error
        if (error === 'شما نمیتوانید به دیدگاه خود واکنش دهید.') {
            alert('شما نمیتوانید به دیدگاه خود واکنش دهید.'); // User-friendly message for self-reaction
        } else if (error === 'User not authenticated') {
            alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
        } else {
            alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
        }
    }

    // Function to get CSRF token
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

        // Add functionality for replies
        const replyLikeButtons = document.querySelectorAll('.reply_like');
        const replyDislikeButtons = document.querySelectorAll('.reply_dislike');
    
        replyLikeButtons.forEach(button => {
            button.addEventListener('click', function() {
                const replyId = this.getAttribute('data-reply-id');
                fetch(`/reply/like/${replyId}/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': getCookie('csrftoken'),
                    },
                })
                .then(response => {
                    if (!response.ok) {
                        return response.json().then(errorData => { throw errorData.error; });
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.liked !== undefined) {
                        // Update like button style
                        this.classList.toggle('liked', data.liked);
                        this.innerHTML = `<svg class="wcc_UpvoteIcon__root" style="color: ${data.liked ? 'rgb(144, 61, 216)' : '#bbbbbb'};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg><span style="color: ${data.liked ? 'rgb(144,61,216)' : ''};">${data.likes_count}</span>`;
    
                        // Update the dislike button if it was previously liked
                        const dislikeButton = document.querySelector(`.reply_dislike[data-reply-id="${replyId}"]`);
                        if (dislikeButton) {
                            dislikeButton.classList.remove('disliked');
                            dislikeButton.innerHTML = `<svg class="wcc_DownvoteIcon__root" style="color: #bbbbbb;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.dislikes_count}`;
                        }
                    }
                })
                .catch(error => {
                    if (error === 'شما نمیتوانید به پاسخ خود واکنش دهید.') {
                        alert('شما نمیتوانید به پاسخ خود واکنش دهید.'); // User-friendly message for self-reaction
                    } else if (error === 'User not authenticated') {
                        alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
                    } else {
                        alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
                    }
                });
            });
        });
    
        replyDislikeButtons.forEach(button => {
            button.addEventListener('click', function() {
                const replyId = this.getAttribute('data-reply-id');
                fetch(`/reply/dislike/${replyId}/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': getCookie('csrftoken'),
                    },
                })
                .then(response => {
                    if (!response.ok) {
                        return response.json().then(errorData => { throw errorData.error; });
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.disliked !== undefined) {
                        // Update dislike button style
                        this.classList.toggle('disliked', data.disliked);
                        this.innerHTML = `<svg class="wcc_DownvoteIcon__root" style="color: ${data.disliked ? 'rgb(144,61,216)' : '#bbbbbb'};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg><span style="color: ${data.disliked ? 'rgb(144,61,216)' : ''};">${data.dislikes_count}</span>`;
                        // Update the like button if it was previously disliked
                        const likeButton = document.querySelector(`.reply_like[data-reply-id="${replyId}"]`);
                        if (likeButton) {
                            likeButton.classList.remove('liked');
                            likeButton.innerHTML = `<svg class="wcc_UpvoteIcon__root" style="color: #bbbbbb;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.likes_count}`;
                        }
                    }
                })
                .catch(error => {
                    if (error === 'شما نمیتوانید به پاسخ خود واکنش دهید.') {
                        alert('شما نمیتوانید به پاسخ خود واکنش دهید.'); // User-friendly message for self-reaction
                    } else if (error === 'User not authenticated') {
                        alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
                    } else {
                        alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
                    }
                });
            });
        });
    
        // Function to get CSRF token
        function getCookie(name) {
            let cookieValue = null;
            if (document.cookie && document.cookie !== '') {
                const cookies = document.cookie.split(';');
                for (let i = 0; i < cookies.length; i++) {
                    const cookie = cookies[i].trim();
                    if (cookie.substring(0, name.length + 1) === (name + '=')) {
                        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                        break;
                    }
                }
            }
            return cookieValue;
        }
    });























    document.addEventListener('DOMContentLoaded', function() {
        const csrfToken = getCookie('csrftoken');
        setupLikeDislikeButtons(); // Set up buttons on load
    
        // Load more button functionality
        document.getElementById('load-more').addEventListener('click', function (){
            const loadingIcon = document.getElementById('loading-icon');
            const loadMoreButton = this; // Reference to the entire button


            loadingIcon.style.display = 'block'; // Show loading icon
            loadMoreButton.style.display = 'none'; // Hide the entire button


            
            const button = this;
            let offset = parseInt(button.getAttribute('data-offset'), 10);
            const nextPage = Math.ceil(offset / 10) + 1;
            const url = `/load_comments/${comic_id}/${episode_number}/?page=${nextPage}`;
            console.log('Fetching comments from:', url);
            
            fetch(`/load_comments/${comic_id}/${episode_number}/?page=${nextPage}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                
                .then(data =>{
                    const commentsContainer = document.getElementById('comments-container');
                    const csrfToken = getCookie('csrftoken');
                    const userIsAuthenticated = data.userIsAuthenticated; // Capture the variable
                    data.comments.forEach(comment => {
                        const likedClass = comment.user_liked ? 'liked' : '';
                        const dislikedClass = comment.user_disliked ? 'disliked' : '';
                        const isAuthor = comment.author_id === currentUserId;
                        const repliesButtonLabel = comment.total_replies > 0 ? `${comment.total_replies} پاسخ` : 'پاسخ';
                
                        const repliesHtml = comment.replies_list.map(reply => {
                            const likedClassReply = reply.user_liked_reply ? 'liked' : '';
                            const dislikedClassReply = reply.user_disliked_reply ? 'disliked' : '';
                            const isReplyAuthor = reply.is_author;
                            return `
                                <li class="comment_item comment_item_replied">
                                    <div class="comment_item_cont">
                                        <svg class="wcc_BottomLeftCornerIcon__root wcc_CommentItem__corner" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="7" height="7" fill="none"><path d="M1 0.5V7.5H8" stroke="currentColor"></path></svg>
                                            <div class="comment_item_header">
                                                <div class="comment_item_header_username">
                                                <span class="comment_item_header_name">${reply.username}</span>
                                                </div>
                                                <time class="comment_item_header_created">${reply.created || "تاریخی ثبت نشده است"}</time>
                                            </div>
                                    ${isReplyAuthor ? `
                                    <button class="comment_menu" onclick="toggleMenu(event)">
                                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                            <circle cx="1" cy="5.5" r="1"></circle>
                                            <circle cx="1" cy="10.5" r="1"></circle>
                                            <circle cx="1" cy="15.5" r="1"></circle>
                                        </svg>
                                    </button>
                                    <div class="dropdown_menu" style="display: none;">
                                        <button class="edit_option" onclick="toggleEdit(event)">ویرایش</button>
                                    <form action="/delete_reply/${reply.id}/" method="POST" class="delete-reply-form">
                                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}">
                                        <button type="button" class="delete_option" onclick="confirmDeleteReply(event, '${comic_id}', '${reply.id}')">حذف</button>
                                    </form>
                                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                    </div>
                                    ` : `
                                    <button class="comment_menu" onclick="toggleMenu(event)">
                                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                            <circle cx="1" cy="5.5" r="1"></circle>
                                            <circle cx="1" cy="10.5" r="1"></circle>
                                            <circle cx="1" cy="15.5" r="1"></circle>
                                        </svg>
                                    </button>
                                    <div class="dropdown_menu" style="display: none;">
                                        <button class="report_option" onclick="openReportModal(event, '${reply.id}', 'reply')">گزارش</button>
                                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                    </div>
                            `}
                           
                            <div class="comment_body">
                                <div class="comment_tx_cont">
                                    <p class="tx_cont">
                                    <span class="comment_text">${reply.body}</span>
                                    </p>
                            <form class="comment_form_folder edit_form edit_form_reply" style="display: none;" method="POST" action="/reply/${reply.id}/edit/" onsubmit="return submitEdit(event, this);">
                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                        <div class="form_group">
                        <textarea id="editCommentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500">${reply.body}</textarea>
                            <div class="button_group">
                                <button type="button" class="button_cancle_form" onclick="cancelEdit(event)">
                                    <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="34" height="34" viewBox="0 0 122.881 122.88" enable-background="new 0 0 122.881 122.88" xml:space="preserve" fill="currentColor"><g><path fill-rule="evenodd" clip-rule="evenodd" d="M61.44,0c33.933,0,61.441,27.507,61.441,61.439 c0,33.933-27.508,61.44-61.441,61.44C27.508,122.88,0,95.372,0,61.439C0,27.507,27.508,0,61.44,0L61.44,0z M81.719,36.226 c1.363-1.363,3.572-1.363,4.936,0c1.363,1.363,1.363,3.573,0,4.936L66.375,61.439l20.279,20.278c1.363,1.363,1.363,3.573,0,4.937 c-1.363,1.362-3.572,1.362-4.936,0L61.44,66.376L41.162,86.654c-1.362,1.362-3.573,1.362-4.936,0c-1.363-1.363-1.363-3.573,0-4.937 l20.278-20.278L36.226,41.162c-1.363-1.363-1.363-3.573,0-4.936c1.363-1.363,3.573-1.363,4.936,0L61.44,56.504L81.719,36.226 L81.719,36.226z"/></g></svg>
                                </button>
                                <button type="submit" id="submitEditButton" class="button_form">
                                        <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="18" height="18">
                                        <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                            </form>
                                </div>
                            </div>
                                <div class="comment_item_action">
                                    <div class="comment_reaction">
                                        <button class="reply_like ${likedClassReply}" data-reply-id="${reply.id}">
                                                <svg class="wcc_UpvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${reply.likes_count}
                                        </button>
                                        <button class="reply_dislike ${dislikedClassReply}" data-reply-id="${reply.id}">
                                                <svg class="wcc_DownvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${reply.dislikes_count}
                                        </button>
                                    </div>
                                </div>
                                    </div>
                                </li>`;
                            }).join('');
                        const commentHtml = `
                            <li class="comment_item">
                                <div class="comment_item_cont">
                                    <div class="comment_item_header">
                                        <div class="comment_item_header_username">
                                            <span class="comment_item_header_name">${comment.username}</span>
                                        </div>
                                        <time class="comment_item_header_created">${comment.created || "تاریخی ثبت نشده است"}</time>
                                    </div>
                                    ${isAuthor ? `
                                    <button class="comment_menu" onclick="toggleMenu(event)">
                                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                            <circle cx="1" cy="5.5" r="1"></circle>
                                            <circle cx="1" cy="10.5" r="1"></circle>
                                            <circle cx="1" cy="15.5" r="1"></circle>
                                        </svg>
                                    </button>
                                    <div class="dropdown_menu" style="display: none;">
                                        <button class="edit_option" onclick="toggleEdit(event)">ویرایش</button>
                                        <form action="/comic/${comic_id}/delete_comment/${comment.id}/" method="POST">
                                            <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                                            <button type="button" class="delete_option" onclick="confirmDelete(event, ${comic_id}, ${comment.id})">حذف</button>
                                        </form>
                                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                    </div>
                                    ` : `
                                    <button class="comment_menu" onclick="toggleMenu(event)">
                                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                            <circle cx="1" cy="5.5" r="1"></circle>
                                            <circle cx="1" cy="10.5" r="1"></circle>
                                            <circle cx="1" cy="15.5" r="1"></circle>
                                        </svg>
                                    </button>
                                    <div class="dropdown_menu" style="display: none;">
                                        <button class="report_option" onclick="openReportModal(event, '${comment.id}', 'comment')">گزارش</button>
                                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                    </div>
                            `}
                                    <div class="comment_body">
                                        <div class="comment_tx_cont">
                                            <p class="tx_cont">
                                                <span class="comment_text">${comment.body}</span>
                                            </p>
                    <form class="comment_form_folder edit_form" style="display: none;" method="POST" action="/comic/${comic_id}/comment/${comment.id}/edit/" onsubmit="return submitEdit(event, this);">
                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                        <div class="form_group">
                        <textarea id="editCommentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500">${comment.body}</textarea>
                            <div class="button_group">
                                <button type="button" class="button_cancle_form" onclick="cancelEdit(event)">
                                    <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="34" height="34" viewBox="0 0 122.881 122.88" enable-background="new 0 0 122.881 122.88" xml:space="preserve" fill="currentColor"><g><path fill-rule="evenodd" clip-rule="evenodd" d="M61.44,0c33.933,0,61.441,27.507,61.441,61.439 c0,33.933-27.508,61.44-61.441,61.44C27.508,122.88,0,95.372,0,61.439C0,27.507,27.508,0,61.44,0L61.44,0z M81.719,36.226 c1.363-1.363,3.572-1.363,4.936,0c1.363,1.363,1.363,3.573,0,4.936L66.375,61.439l20.279,20.278c1.363,1.363,1.363,3.573, 0,4.937 c-1.363,1.362-3.572,1.362-4.936,0L61.44,66.376L41.162,86.654c-1.362,1.362-3.573,1.362-4.936,0c-1.363-1.363-1.363-3.573,0-4.937 l20.278-20.278L36.226,41.162c-1.363-1.363-1.363-3.573,0-4.936c1.363-1.363,3.573-1.363,4.936,0L61.44,56.504L81.719,36.226 L81.719,36.226z"/></g></svg>
                                </button>
                                <button type="submit" id="submitEditButton" class="button_form">
                                        <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512" width="18" height="18">
                                        <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </form>
                                        </div>
                                    </div>
                                    <div class="comment_item_action">
                        <button class="reply_folder" onclick="toggleReplies(event, '${comment.id}')"> ${repliesButtonLabel} </button>
                                            <div class="comment_reaction">
                                                <button class="comment_like ${likedClass}" data-comment-id="${comment.id}">
                                                        <svg class="wcc_UpvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>
                                        ${comment.likes_count}
                                                </button>
                                                <button class="comment_dislike ${dislikedClass}" data-comment-id="${comment.id}">
                                                        <svg class="wcc_DownvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${comment.dislikes_count}
                                                </button>
                                            </div>
                                    </div>
                                    <div class="reply" id="replies-${comment.id}" style="display: none;">
                                        <ul class="comment_list" id="reply-list-${comment.id}">
                                        ${repliesHtml}
                                        </ul>
                                       <div class="comment_more comment_more_reply">
                            ${comment.total_replies > 10 ? `
                                <button class="more" data-comment-id="${comment.id}" data-offset="10">
                                    <span>بیشتر</span>
                                    <svg class="comment_more_ico" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 11" fill="#999999">
                                        <path fill-rule="evenodd" clip-rule="evenodd" d="M4.99996 6.74232L1.25764 3L0.416626 3.84102L4.99996 8.42435L9.58329 3.84102L8.74228 3L4.99996 6.74232Z"></path>
                                    </svg>
                                </button>
                                        <div class="loader" style="display: none;">
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" overflow="visible" fill="#868686" stroke="none" class="comment_more_progress">
                                                <defs>
                                                    <circle id="loader" r="4" cx="50" cy="50" transform="translate(0 -30)"/>
                                                </defs>  
                                                <use xlink:href="#loader" transform="rotate(36 50 50)">
                                                    <animate attributeName="opacity" values="0;1;0" dur="1s" begin="0.10s" repeatCount="indefinite"></animate>
                                                </use>
                                            </svg>
                                        </div>
                            ` : ``}
                                       </div>
                                        <div class="comment_form_folder comment_form_folder_reply">
                                            <svg class="wcc_BottomLeftCornerIcon__root wcc_Editor__bottomLeftCornerIcon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="7" height="7" fill="none"><path d="M1 0.5V7.5H8" stroke="currentColor"></path></svg>
                                        ${userIsAuthenticated ? `
                                            <form method="POST" action="/reply_sent/${comment.id}/" autocomplete="off" onsubmit="return handleReplySubmit(event, this, '${comment.id}')">
                                                <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                                                        <div class="form_group">
                                                            <textarea id="commentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500"></textarea>
                                                            <button type="submit" id="submitButton" class="button_form">
                                                                <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512" width="18" height="18">
                                                                    <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                                                                </svg>
                                                            </button>
                                                        </div>
                                            </form>
                                            ` : `
                                    <a href="/login/">
                                        <textarea name="body" class="comment_form" placeholder="لطفا برای ثبت دیدگاه وارد شوید"></textarea>
                                        <a class="button_form" href="/login/">
                                            <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="24" height="24">
                                                <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16 .47-20 .23z"/>
                                            </svg>
                                        </a>
                                    </a>
                                `}
                                        </div>
                                        <div class="reply_unfold">
                                            <button class="unfold" onclick="toggleReplies(event, '${comment.id}')">
                                                نمایش کمتر<svg class="comment_less_ico" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 7" fill="none" aria-hidden="true"><path d="M10.5 6L5.5 1L0.5 6" stroke-width="1.2"></path></svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </li>`;
                        
                        
                            commentsContainer.innerHTML += commentHtml;
                            const replyForms = commentsContainer.querySelectorAll(`#reply-list-${comment.id} .comment_form_folder_reply form`);
                            replyForms.forEach(replyForm => {
                                setupReplyListeners(replyForm, comment.id); // Update with the correct comment ID
                            });
                        });
    
                    // Call the setup function to attach new event listeners
                    setupReplyButtons();
                    initializeLoadMoreReplies();
                    setupReplyLikeDislikeButtons();
                    setupLikeDislikeButtons();
                    setupEditFormListeners();

                    
                // Hide loading icon and show the button again
                loadingIcon.style.display = 'none';
                loadMoreButton.style.display = 'inline'; // Show the button again                    
                    // Update the offset for the next load
                    offset += 10;
                    if (data.has_next) {
                        button.setAttribute('data-offset', offset);
                    } else {
                        button.style.display = 'none'; // Hide button if no more comments
                    }

                })
                .catch(error => {
                    console.error('There was a problem with the fetch operation:', error);
                    loadingIcon.style.display = 'none'; // Hide loading icon on error
                    loadMoreButton.style.display = 'inline'; // Show the button again on error
                });
        });



        function setupReplyListeners(replyForm, commentId) {
            const replyInput = replyForm.querySelector('textarea[name="body"]');
            const replyButton = replyForm.querySelector('button[type="submit"]');
    
            replyInput.addEventListener('input', function () {
                updateReplyButtonState(replyInput, replyButton);
            });
    
            replyForm.addEventListener('submit', function (event) {
                event.preventDefault(); // Prevent default form submission
                const formData = new FormData(replyForm);
                fetch(replyForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest' // Indicate AJAX request
                    }
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        replyInput.value = ''; // Clear input
                        updateReplyButtonState(replyInput, replyButton);
                        const newReply = document.createElement('li');
                        newReply.classList.add('comment_item', 'comment_item_replied');
                        newReply.innerHTML = `
                            <div class="comment_item_cont">
                                <div class="comment_item_header">
                                    <div class="comment_item_header_username">
                                        <span class="comment_item_header_name">${data.reply.username}</span>
                                    </div>
                                    <time class="comment_item_header_created">${data.reply.created || "تاریخی ثبت نشده است"}</time>
                                </div>
                                <div class="comment_body">
                                    <div class="comment_tx_cont">
                                        <p class="tx_cont">
                                            <span class="comment_text">${data.reply.body}</span>
                                        </p>
                                    </div>
                                </div>
                            </div>`;
                        const replyList = document.getElementById(`reply-list-${commentId}`);
                        replyList.appendChild(newReply);
                    } else {
                        alert('Error submitting reply: ' + data.errors.join(', '));
                    }
                })
                .catch(error => {
                    console.error('There was a problem with the fetch operation:', error);
                });
            });
        }

        

        
        
        function updateReplyButtonState(replyInput, replyButton) {
        
            if (replyInput.value.trim() !== '') {
        
                replyButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
        
                replyButton.classList.remove('disabled'); // Remove disabled class
        
                replyButton.style.cursor = 'pointer'; // Change cursor to pointer
        
            } else {
        
                replyButton.style.backgroundColor = '#e0e0e0'; // Change back to default
        
                replyButton.classList.add('disabled'); // Add disabled class
        
                replyButton.style.cursor = 'not-allowed'; // Change cursor to not-allowed
        
            }
        
        } 
    

        // window.handleReplySubmit = function(event, form, commentId) {
        //     event.preventDefault(); // Prevent default form submission
        //     const formData = new FormData(form);
        //     const csrfToken = getCookie('csrftoken');
    
        //     fetch(form.action, {
        //         method: 'POST',
        //         headers: {
        //             'X-CSRFToken': csrfToken,
        //         },
        //         body: formData,
        //     })
        //     .then(response => response.json())
        //     .then(data => {
        //         if (data.success) {
        //             const replyList = document.getElementById(`reply-list-${commentId}`);
        //             const likedClassReply = data.reply.user_liked_reply ? 'liked' : '';
        //             const dislikedClassReply = data.reply.user_disliked_reply ? 'disliked' : '';
        //             const isReplyAuthor = data.reply.is_author;
        //             const newReplyHtml = `
        //                 <li class="comment_item comment_item_replied new-reply">
        //                     <div class="comment_item_cont">
        //                     <svg class="wcc_BottomLeftCornerIcon__root wcc_CommentItem__corner" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="7" height="7" fill="none"><path d="M1 0.5V7.5H8" stroke="currentColor"></path></svg>
        //                         <div class="comment_item_header">
        //                             <div class="comment_item_header_username">
        //                                 <span class="comment_item_header_name">${data.reply.username}</span>
        //                             </div>
        //                             <time class="comment_item_header_created">${data.reply.created}</time>
        //                         </div>
        //                             ${isReplyAuthor ? `
        //                             <button class="comment_menu" onclick="toggleMenu(event)">
        //                                 <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
        //                                     <circle cx="1" cy="5.5" r="1"></circle>
        //                                     <circle cx="1" cy="10.5" r="1"></circle>
        //                                     <circle cx="1" cy="15.5" r="1"></circle>
        //                                 </svg>
        //                             </button>
        //                             <div class="dropdown_menu" style="display: none;">
        //                                 <button class="edit_option" onclick="toggleEdit(event)">ویرایش</button>
        //                             <form action="/delete_reply/${data.reply.id}/" method="POST" class="delete-reply-form">
        //                                 <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}">
        //                                 <button type="button" class="delete_option" onclick="confirmDeleteReply(event, '${data.comic_id}', '${data.reply.id}')">حذف</button>
        //                             </form>
        //                                 <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
        //                             </div>
        //                             ` : `
        //                             <button class="comment_menu" onclick="toggleMenu(event)">
        //                                 <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
        //                                     <circle cx="1" cy="5.5" r="1"></circle>
        //                                     <circle cx="1" cy="10.5" r="1"></circle>
        //                                     <circle cx="1" cy="15.5" r="1"></circle>
        //                                 </svg>
        //                             </button>
        //                             <div class="dropdown_menu" style="display: none;">
        //                                 <button class="report_option" onclick="openReportModal(event, '${data.reply.id}', 'reply')">گزارش</button>
        //                                 <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
        //                             </div>
        //                     `}
                           
        //                     <div class="comment_body">
        //                         <div class="comment_tx_cont">
        //                             <p class="tx_cont">
        //                             <span class="comment_text">${data.reply.body}</span>
        //                             </p>
        //                     <form class="comment_form_folder edit_form edit_form_reply" style="display: none;" method="POST" action="/reply/${data.reply.id}/edit/" onsubmit="return submitEdit(event, this);">
        //                 <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
        //                 <div class="form_group">
        //                 <textarea id="editCommentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500">${data.reply.body}</textarea>
        //                     <div class="button_group">
        //                         <button type="button" class="button_cancle_form" onclick="cancelEdit(event)">
        //                             <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="34" height="34" viewBox="0 0 122.881 122.88" enable-background="new 0 0 122.881 122.88" xml:space="preserve" fill="currentColor"><g><path fill-rule="evenodd" clip-rule="evenodd" d="M61.44,0c33.933,0,61.441,27.507,61.441,61.439 c0,33.933-27.508,61.44-61.441,61.44C27.508,122.88,0,95.372,0,61.439C0,27.507,27.508,0,61.44,0L61.44,0z M81.719,36.226 c1.363-1.363,3.572-1.363,4.936,0c1.363,1.363,1.363,3.573,0,4.936L66.375,61.439l20.279,20.278c1.363,1.363,1.363,3.573,0,4.937 c-1.363,1.362-3.572,1.362-4.936,0L61.44,66.376L41.162,86.654c-1.362,1.362-3.573,1.362-4.936,0c-1.363-1.363-1.363-3.573,0-4.937 l20.278-20.278L36.226,41.162c-1.363-1.363-1.363-3.573,0-4.936c1.363-1.363,3.573-1.363,4.936,0L61.44,56.504L81.719,36.226 L81.719,36.226z"/></g></svg>
        //                         </button>
        //                         <button type="submit" id="submitEditButton" class="button_form">
        //                                 <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="18" height="18">
        //                                 <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
        //                             </svg>
        //                         </button>
        //                     </div>
        //                 </div>
        //                     </form>
        //                         </div>
        //                     </div>
        //                         <div class="comment_item_action">
        //                             <div class="comment_reaction">
        //                                 <button class="reply_like ${likedClassReply}" data-reply-id="${data.reply.id}">
        //                                         <svg class="wcc_UpvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.reply.likes_count}
        //                                 </button>
        //                                 <button class="reply_dislike ${dislikedClassReply}" data-reply-id="${data.reply.id}">
        //                                         <svg class="wcc_DownvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.reply.dislikes_count}
        //                                 </button>
        //                             </div>
        //                         </div>
        //                             </div>
        //                         </li>`;
        //             replyList.innerHTML += newReplyHtml; // Append the new reply to the reply list
        //             form.reset(); // Reset the form after submission
        //             setupReplyLikeDislikeButtons();
        //         } else {
        //             console.error('Error submitting reply:', data.errors);
        //         }
        //     })
        //     .catch(error => {
        //         console.error('Error submitting reply:', error);
        //     });
        // };




    function setupReplyButtons() {
        const mainCommentInput = document.getElementById('commentInput'); // Original comment input
        const mainSubmitButton = document.getElementById('submitButton'); // Original submit button
    
        // Reply comment form elements
        const replyCommentInputs = document.querySelectorAll('.comment_form_folder_reply textarea'); // Select all reply textareas
        const replySubmitButtons = document.querySelectorAll('.comment_form_folder_reply .button_form'); // Select all reply buttons
    
        // Function to update button state for main comment form
        function updateMainCommentButtonState() {
            if (mainCommentInput.value.trim() !== '') {
                mainSubmitButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                mainSubmitButton.classList.remove('disabled'); // Remove disabled class
                mainSubmitButton.style.cursor = 'pointer'; // Change cursor to pointer
            } else {
                mainSubmitButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                mainSubmitButton.classList.add('disabled'); // Add disabled class
                mainSubmitButton.style.cursor = 'not-allowed'; // Change cursor to not-allowed
            }
        }
    
        // Function to update button state for reply forms
        function updateReplyButtonState(replyInput, replyButton) {
            if (replyInput.value.trim() !== '') {
                replyButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                replyButton.classList.remove('disabled'); // Remove disabled class
                replyButton.style.cursor = 'pointer'; // Change cursor to pointer
            } else {
                replyButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                replyButton.classList.add('disabled'); // Add disabled class
                replyButton.style.cursor = 'not-allowed'; // Change cursor to not-allowed
            }
        }
    
        // Initial check on page load for the main comment form
        updateMainCommentButtonState();
    
        // Add input event listener for the main comment form
        mainCommentInput.addEventListener('input', updateMainCommentButtonState);
    
        // Prevent form submission on Enter key press for the main comment form
        mainCommentInput.addEventListener('keydown', function(event) {
            if (event.key === 'Enter') {
                event.preventDefault(); // Prevent form submission
                const start = this.selectionStart;
                const end = this.selectionEnd;
                this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
            }
        });
    
        // Add input event listeners for each reply form textarea and button pair
        replyCommentInputs.forEach((replyInput, index) => {
            const replyButton = replySubmitButtons[index];
            
            updateReplyButtonState(replyInput, replyButton); // Initial check
    
            replyInput.addEventListener('input', function() {
                updateReplyButtonState(replyInput, replyButton);
            });
    
            // Prevent form submission on Enter key press for reply forms
            replyInput.addEventListener('keydown', function(event) {
                if (event.key === 'Enter') {
                    event.preventDefault(); // Prevent form submission
                    const start = this.selectionStart;
                    const end = this.selectionEnd;
                    this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                    this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
                }
            });
        });    
    }




   function initializeLoadMoreReplies() {
    document.querySelectorAll('.more').forEach(button => {
        button.addEventListener('click', function () {
            const commentId = this.getAttribute('data-comment-id');
            let offset = parseInt(this.getAttribute('data-offset'), 10);
            const nextPage = Math.ceil(offset / 10) + 1;

            // Show the loader
            const loader = this.nextElementSibling; // Assuming loader is the next sibling
            loader.style.display = 'block';
            this.style.display = 'none'; // Optionally hide the button while loading


            fetch(`/load_replies/${commentId}/?page=${nextPage}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                .then(data => {
                    const replyList = document.getElementById(`reply-list-${commentId}`);
                    const csrfToken = getCookie('csrftoken');
                    data.replies.forEach(reply => {
                        const isAuthor = reply.author_id === currentUserId;
                        const likedClass = reply.user_liked ? 'liked' : '';
                        const dislikedClass = reply.user_disliked ? 'disliked' : '';
                        const replyHtml = `
                        <li class="comment_item comment_item_replied">
                            <div class="comment_item_cont">
                                <svg class="wcc_BottomLeftCornerIcon__root wcc_CommentItem__corner" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="7" height="7" fill="none"><path d="M1 0.5V7.5H8" stroke="currentColor"></path></svg>
                                <div class="comment_item_header">
                                    <div class="comment_item_header_username">
                                        <span class="comment_item_header_name">${reply.username}</span>
                                    </div>
                                    <time class="comment_item_header_created">${reply.created || "تاریخی ثبت نشده است"}</time>
                                </div>
                                ${isAuthor ? `
                                <button class="comment_menu" onclick="toggleMenu(event)">
                                    <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                        <circle cx="1" cy="5.5" r="1"></circle>
                                        <circle cx="1" cy="10.5" r="1"></circle>
                                        <circle cx="1" cy="15.5" r="1"></circle>
                                    </svg>
                                </button>
                                <div class="dropdown_menu" style="display: none;">
                                    <button class="edit_option" onclick="toggleEdit(event)">ویرایش</button>
                                    <form action="/delete_reply/${reply.id}/" method="POST" class="delete-reply-form">
                                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}">
                                        <button type="button" class="delete_option" onclick="confirmDeleteReply(event, '${comic_id}', '${reply.id}')">حذف</button>
                                    </form>
                                    <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                </div>
                                ` : `
                                <button class="comment_menu" onclick="toggleMenu(event)">
                                    <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                        <circle cx="1" cy="5.5" r="1"></circle>
                                        <circle cx="1" cy="10.5" r="1"></circle>
                                        <circle cx="1" cy="15.5" r="1"></circle>
                                    </svg>
                                </button>
                                <div class="dropdown_menu" style="display: none;">
                                    <button class="report_option" onclick="openReportModal(event, '${reply.id}', 'reply')">گزارش</button>
                                    <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                </div>
                        `}
                                <div class="comment_body">
                                    <div class="comment_tx_cont">
                                        <p class="tx_cont">
                                            <span class="comment_text">${reply.body}</span>
                                        </p>
                <form class="comment_form_folder edit_form edit_form_reply" style="display: none;" method="POST" action="/reply/${reply.id}/edit/" onsubmit="return submitEdit(event, this);">
                    <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                    <div class="form_group">
                    <textarea id="editCommentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500">${reply.body}</textarea>
                        <div class="button_group">
                            <button type="button" class="button_cancle_form" onclick="cancelEdit(event)">
                                <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="34" height="34" viewBox="0 0 122.881 122.88" enable-background="new 0 0 122.881 122.88" xml:space="preserve" fill="currentColor"><g><path fill-rule="evenodd" clip-rule="evenodd" d="M61.44,0c33.933,0,61.441,27.507,61.441,61.439 c0,33.933-27.508,61.44-61.441,61.44C27.508,122.88,0,95.372,0,61.439C0,27.507,27.508,0,61.44,0L61.44,0z M81.719,36.226 c1.363-1.363,3.572-1.363,4.936,0c1.363,1.363,1.363,3.573,0,4.936L66.375,61.439l20.279,20.278c1.363,1.363,1.363,3.573,0,4.937 c-1.363,1.362-3.572,1.362-4.936,0L61.44,66.376L41.162,86.654c-1.362,1.362-3.573,1.362-4.936,0c-1.363-1.363-1.363-3.573,0-4.937 l20.278-20.278L36.226,41.162c-1.363-1.363-1.363-3.573,0-4.936c1.363-1.363,3.573-1.363,4.936,0L61.44,56.504L81.719,36.226 L81.719,36.226z"/></g></svg>
                            </button>
                            <button type="submit" id="submitEditButton" class="button_form">
                                    <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="18" height="18">
                                    <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                </form>
                                    </div>
                                </div>
                                <div class="comment_item_action">
                                        <div class="comment_reaction">
                                            <button class="reply_like ${likedClass}" data-reply-id="${reply.id}">
                                                    <svg class="wcc_UpvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${reply.likes_count}
                                            </button>
                                            <button class="reply_dislike ${dislikedClass}" data-reply-id="${reply.id}">
                                                    <svg class="wcc_DownvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${reply.dislikes_count}
                                            </button>
                                        </div>
                                </div>
                            </div>
                        </li>`;
                        replyList.innerHTML += replyHtml;
                    });

                    setupEditFormListeners();
                    setupLikeDislikeButtons();


                    // Update offset and check if there are more replies
                    offset += data.replies.length;
                    this.setAttribute('data-offset', offset);

                    // Hide the button if no more replies
                    if (data.replies.length < 10 || !data.has_next) {
                        this.style.display = 'none';
                    } else {
                        this.style.display = 'block'; // Show button if more replies are available
                    }

                    // Hide the loader
                    loader.style.display = 'none';
                })
                .catch(error => {
                    console.error('Error loading replies:', error);
                    loader.style.display = 'none'; // Hide loader on error
                });
        });
    });


    function setupLikeDislikeButtons() {
        const likeButtons = document.querySelectorAll('.reply_like');
        const dislikeButtons = document.querySelectorAll('.reply_dislike');

        likeButtons.forEach(button => {
            button.removeEventListener('click', handleLike); // Important to remove previous listeners
            button.addEventListener('click', handleLike);
        });

        dislikeButtons.forEach(button => {
            button.removeEventListener('click', handleDislike); // Important to remove previous listeners
            button.addEventListener('click', handleDislike);
        });
    }

    function handleLike() {
        const replyId = this.getAttribute('data-reply-id');
        fetch(`/reply/like/${replyId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken'),
            },
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errorData => { throw errorData.error; });
            }
            return response.json();
        })
        .then(data => {
            if (data.liked !== undefined) {
                this.classList.toggle('liked', data.liked);
                this.innerHTML = `<svg class="wcc_UpvoteIcon__root" style="color: ${data.liked ? 'rgb(144, 61, 216)' : '#bbbbbb'};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg><span style="color: ${data.liked ? 'rgb(144,61,216)' : ''};">${data.likes_count}</span>`;

                // Update the dislike button if it was previously liked
                const dislikeButton = document.querySelector(`.reply_dislike[data-reply-id="${replyId}"]`);
                if (dislikeButton) {
                    dislikeButton.classList.remove('disliked');
                    dislikeButton.innerHTML = `<svg class="wcc_DownvoteIcon__root" style="color: #bbbbbb;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.dislikes_count}`;
                }
            }
        })
        .catch(error => {
            if (error === 'شما نمیتوانید به پاسخ خود واکنش دهید.') {
                alert('شما نمیتوانید به دیدگاه خود واکنش دهید.'); // User-friendly message for self-reaction
            } else if (error === 'User not authenticated') {
                alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
            } else {
                alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
            }
        });
    }

    function handleDislike() {
        const replyId = this.getAttribute('data-reply-id');
        fetch(`/reply/dislike/${replyId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken'),
            },
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errorData => { throw errorData.error; });
            }
            return response.json();
        })
        .then(data => {
            if (data.disliked !== undefined) {
                this.classList.toggle('disliked', data.disliked);
                this.innerHTML = `<svg class="wcc_DownvoteIcon__root" style="color: ${data.disliked ? 'rgb(144,61,216)' : '#bbbbbb'};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg><span style="color: ${data.disliked ? 'rgb(144,61,216)' : ''};">${data.dislikes_count}</span>`;
    
                // Update the like button if it was previously disliked
                const likeButton = document.querySelector(`.reply_like[data-reply-id="${replyId}"]`);
                if (likeButton) {
                    likeButton.classList.remove('liked');
                    likeButton.innerHTML = `<svg class="wcc_UpvoteIcon__root" style="color: #bbbbbb;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.likes_count}`;
                }
            }
        })
        .catch(error => {
            if (error === 'شما نمیتوانید به پاسخ خود واکنش دهید.') {
                alert('شما نمیتوانید به دیدگاه خود واکنش دهید.'); // User-friendly message for self-reaction
            } else if (error === 'User not authenticated') {
                alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
            } else {
                alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
            }
        });
    }


    function setupEditFormListeners() {
        const editForms = document.querySelectorAll('.edit_form');
        editForms.forEach(form => {
            const editInput = form.querySelector('textarea[name="body"]'); // Get the textarea field in the edit form
            const editSubmitButton = form.querySelector('#submitEditButton'); // Get the submit button in the edit form
    
            // Function to update button state for edit form
            function updateEditButtonState() {
                if (editInput.value.trim() !== '') {
                    editSubmitButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                    editSubmitButton.classList.remove('disabled'); // Remove disabled class
                } else {
                    editSubmitButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                    editSubmitButton.classList.add('disabled'); // Add disabled class
                }
            }
    
            // Initial check on page load for edit form
            updateEditButtonState();
    
            // Add input event listener for edit form
            editInput.addEventListener('input', updateEditButtonState);
    
            // Prevent form submission on Enter key press for edit form
            editInput.addEventListener('keydown', function(event) {
                if (event.key === 'Enter') {
                    event.preventDefault(); // Prevent form submission
                    // Insert a line break
                    const start = this.selectionStart;
                    const end = this.selectionEnd;
                    this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                    this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
                }
            });
        });
    }
    const replyForms = document.querySelectorAll('.comment_form_folder_reply form');
    replyForms.forEach(replyForm => {
        const replyInput = replyForm.querySelector('textarea[name="body"]');
        const replyButton = replyForm.querySelector('button[type="submit"]');
    
        // Update button state on input
        replyInput.addEventListener('input', function() {
            updateReplyButtonState(replyInput, replyButton);
        });
    
        replyForm.addEventListener('submit', function(event) {
            event.preventDefault(); // Prevent the default form submission
            const formData = new FormData(replyForm);
        
            fetch(replyForm.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest' // Indicate that this is an AJAX request
                }
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    // Clear the input field and reset button state
                    replyInput.value = '';
                    updateReplyButtonState(replyInput, replyButton);
    
                    // Append the new reply to the corresponding comment
                    const csrfToken = getCookie('csrftoken');
                    const likedClassReply = data.reply.user_liked_reply ? 'liked' : '';
                    const dislikedClassReply = data.reply.user_disliked_reply ? 'disliked' : '';
                    const isReplyAuthor = data.reply.is_author;
                    const newReply = document.createElement('li');
                    newReply.classList.add('comment_item', 'comment_item_replied');
                    newReply.innerHTML =`
                            <div class="comment_item_cont">
                            <svg class="wcc_BottomLeftCornerIcon__root wcc_CommentItem__corner" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="7" height="7" fill="none"><path d="M1 0.5V7.5H8" stroke="currentColor"></path></svg>
                                <div class="comment_item_header">
                                    <div class="comment_item_header_username">
                                        <span class="comment_item_header_name">${data.reply.username}</span>
                                    </div>
                                    <time class="comment_item_header_created">${data.reply.created}</time>
                                </div>
                                    ${isReplyAuthor ? `
                                    <button class="comment_menu" onclick="toggleMenu(event)">
                                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                            <circle cx="1" cy="5.5" r="1"></circle>
                                            <circle cx="1" cy="10.5" r="1"></circle>
                                            <circle cx="1" cy="15.5" r="1"></circle>
                                        </svg>
                                    </button>
                                    <div class="dropdown_menu" style="display: none;">
                                        <button class="edit_option" onclick="toggleEdit(event)">ویرایش</button>
                                    <form action="/delete_reply/${data.reply.id}/" method="POST" class="delete-reply-form">
                                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}">
                                        <button type="button" class="delete_option" onclick="confirmDeleteReply(event, '${data.comic_id}', '${data.reply.id}')">حذف</button>
                                    </form>
                                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                    </div>
                                    ` : `
                                    <button class="comment_menu" onclick="toggleMenu(event)">
                                        <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                            <circle cx="1" cy="5.5" r="1"></circle>
                                            <circle cx="1" cy="10.5" r="1"></circle>
                                            <circle cx="1" cy="15.5" r="1"></circle>
                                        </svg>
                                    </button>
                                    <div class="dropdown_menu" style="display: none;">
                                        <button class="report_option" onclick="openReportModal(event, '${data.reply.id}', 'reply')">گزارش</button>
                                        <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                    </div>
                            `}
                           
                            <div class="comment_body">
                                <div class="comment_tx_cont">
                                    <p class="tx_cont">
                                    <span class="comment_text">${data.reply.body}</span>
                                    </p>
                            <form class="comment_form_folder edit_form edit_form_reply" style="display: none;" method="POST" action="/reply/${data.reply.id}/edit/" onsubmit="return submitEdit(event, this);">
                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                        <div class="form_group">
                        <textarea id="editCommentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500">${data.reply.body}</textarea>
                            <div class="button_group">
                                <button type="button" class="button_cancle_form" onclick="cancelEdit(event)">
                                    <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="34" height="34" viewBox="0 0 122.881 122.88" enable-background="new 0 0 122.881 122.88" xml:space="preserve" fill="currentColor"><g><path fill-rule="evenodd" clip-rule="evenodd" d="M61.44,0c33.933,0,61.441,27.507,61.441,61.439 c0,33.933-27.508,61.44-61.441,61.44C27.508,122.88,0,95.372,0,61.439C0,27.507,27.508,0,61.44,0L61.44,0z M81.719,36.226 c1.363-1.363,3.572-1.363,4.936,0c1.363,1.363,1.363,3.573,0,4.936L66.375,61.439l20.279,20.278c1.363,1.363,1.363,3.573,0,4.937 c-1.363,1.362-3.572,1.362-4.936,0L61.44,66.376L41.162,86.654c-1.362,1.362-3.573,1.362-4.936,0c-1.363-1.363-1.363-3.573,0-4.937 l20.278-20.278L36.226,41.162c-1.363-1.363-1.363-3.573,0-4.936c1.363-1.363,3.573-1.363,4.936,0L61.44,56.504L81.719,36.226 L81.719,36.226z"/></g></svg>
                                </button>
                                <button type="submit" id="submitEditButton" class="button_form">
                                        <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="18" height="18">
                                        <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                            </form>
                                </div>
                            </div>
                                <div class="comment_item_action">
                                    <div class="comment_reaction">
                                        <button class="reply_like ${likedClassReply}" data-reply-id="${data.reply.id}">
                                                <svg class="wcc_UpvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.reply.likes_count}
                                        </button>
                                        <button class="reply_dislike ${dislikedClassReply}" data-reply-id="${data.reply.id}">
                                                <svg class="wcc_DownvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.reply.dislikes_count}
                                        </button>
                                    </div>
                                </div>
                                    </div>`;
                    setupEditFormListeners();
                    const replyList = document.getElementById(`reply-list-${data.comment.id}`);

                    if (replyList) {
                        replyList.appendChild(newReply);
                    }
                } else {
                    console.error(data.errors);
                    alert('Error submitting reply: ' + data.errors.join(', '));
                }
                // setupReplyLikeDislikeButtons();
            })
            .catch(error => {
                console.error('There was a problem with the fetch operation:', error);
            });
        });


        
    // Initial state update
    updateReplyButtonState(replyInput, replyButton);


// function setupReplyLikeDislikeButtons() {
//     const likeButtons = document.querySelectorAll('.reply_like');
//     const dislikeButtons = document.querySelectorAll('.reply_dislike');

//     likeButtons.forEach(button => {
//         button.removeEventListener('click', handleLikeReply); // Remove previous listeners
//         button.addEventListener('click', handleLikeReply);
//     });

//     dislikeButtons.forEach(button => {
//         button.removeEventListener('click', handleDislikeReply); // Remove previous listeners
//         button.addEventListener('click', handleDislikeReply);
//     });
// }

// function handleLikeReply(event) {
//     event.preventDefault(); // Prevent default action for the button
//     handleError('شما نمیتوانید به پاسخ خود واکنش دهید.'); // Display the message
// }

// function handleDislikeReply(event) {
//     event.preventDefault(); // Prevent default action for the button
//     handleError('شما نمیتوانید به پاسخ خود واکنش دهید.'); // Display the message
// }

// function handleError(error) {
//     alert(error); // Display the error message
// }

    
    
    function setupEditFormListeners() {
        const editForms = document.querySelectorAll('.edit_form');
        editForms.forEach(form => {
            const editInput = form.querySelector('textarea[name="body"]'); // Get the textarea field in the edit form
            const editSubmitButton = form.querySelector('#submitEditButton'); // Get the submit button in the edit form
    
            // Function to update button state for edit form
            function updateEditButtonState() {
                if (editInput.value.trim() !== '') {
                    editSubmitButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                    editSubmitButton.classList.remove('disabled'); // Remove disabled class
                } else {
                    editSubmitButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                    editSubmitButton.classList.add('disabled'); // Add disabled class
                }
            }
    
            // Initial check on page load for edit form
            updateEditButtonState();
    
            // Add input event listener for edit form
            editInput.addEventListener('input', updateEditButtonState);
    
            // Prevent form submission on Enter key press for edit form
            editInput.addEventListener('keydown', function(event) {
                if (event.key === 'Enter') {
                    event.preventDefault(); // Prevent form submission
                    // Insert a line break
                    const start = this.selectionStart;
                    const end = this.selectionEnd;
                    this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                    this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
                }
            });
        });
    }

        function getCookie(name) {
            let cookieValue = null;
            if (document.cookie && document.cookie !== '') {
                const cookies = document.cookie.split(';');
                for (let i = 0; i < cookies.length; i++) {
                    const cookie = cookies[i].trim();
                    if (cookie.substring(0, name.length + 1) === (name + '=')) {
                        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                        break;
                    }
                }
            }
            return cookieValue;
        }
    });


    // Function to get CSRF token
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

}




function setupReplyLikeDislikeButtons() {
    const likeButtons = document.querySelectorAll('.reply_like');
    const dislikeButtons = document.querySelectorAll('.reply_dislike');

    likeButtons.forEach(button => {
        button.removeEventListener('click', handleLikeReply); // Important to remove previous listeners
        button.addEventListener('click', handleLikeReply);
    });

    dislikeButtons.forEach(button => {
        button.removeEventListener('click', handleDislikeReply); // Important to remove previous listeners
        button.addEventListener('click', handleDislikeReply);
    });
}



    function handleLikeReply() {
        const replyId = this.getAttribute('data-reply-id');
        fetch(`/reply/like/${replyId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken'),
            },
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errorData => { throw errorData.error; });
            }
            return response.json();
        })
        .then(data => {
            if (data.liked !== undefined) {
                this.classList.toggle('liked', data.liked);
                this.innerHTML = `<svg class="wcc_UpvoteIcon__root" style="color: ${data.liked ? 'rgb(144, 61, 216)' : '#bbbbbb'};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg><span style="color: ${data.liked ? 'rgb(144,61,216)' : ''};">${data.likes_count}</span>`;

                // Update the dislike button if it was previously liked
                const dislikeButton = document.querySelector(`.reply_dislike[data-reply-id="${replyId}"]`);
                if (dislikeButton) {
                    dislikeButton.classList.remove('disliked');
                    dislikeButton.innerHTML = `<svg class="wcc_DownvoteIcon__root" style="color: #bbbbbb;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.dislikes_count}`;
                }
            }
        })
        .catch(error => {
            if (error === 'شما نمیتوانید به پاسخ خود واکنش دهید.') {
                alert('شما نمیتوانید به دیدگاه خود واکنش دهید.'); // User-friendly message for self-reaction
            } else if (error === 'User not authenticated') {
                alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
            } else {
                alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
            }
        });
    }

    function handleDislikeReply() {
        const replyId = this.getAttribute('data-reply-id');
        fetch(`/reply/dislike/${replyId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken'),
            },
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errorData => { throw errorData.error; });
            }
            return response.json();
        })
        .then(data => {
            if (data.disliked !== undefined) {
                this.classList.toggle('disliked', data.disliked);
                this.innerHTML = `<svg class="wcc_DownvoteIcon__root" style="color: ${data.disliked ? 'rgb(144,61,216)' : '#bbbbbb'};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg><span style="color: ${data.disliked ? 'rgb(144,61,216)' : ''};">${data.dislikes_count}</span>`;

                // Update the like button if it was previously disliked
                const likeButton = document.querySelector(`.reply_like[data-reply-id="${replyId}"]`);
                if (likeButton) {
                    likeButton.classList.remove('liked');
                    likeButton.innerHTML = `<svg class="wcc_UpvoteIcon__root" style="color: #bbbbbb;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.likes_count}`;
                }
            }
        })
        .catch(error => {
            if (error === 'شما نمیتوانید به پاسخ خود واکنش دهید.') {
                alert('شما نمیتوانید به دیدگاه خود واکنش دهید.'); // User-friendly message for self-reaction
            } else if (error === 'User not authenticated') {
                alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
            } else {
                alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
            }
        });
    }






    

    function setupLikeDislikeButtons() {
        const likeButtons = document.querySelectorAll('.comment_like');
        const dislikeButtons = document.querySelectorAll('.comment_dislike');

        likeButtons.forEach(button => {
            button.removeEventListener('click', handleLike); // Important to remove previous listeners
            button.addEventListener('click', handleLike);
        });

        dislikeButtons.forEach(button => {
            button.removeEventListener('click', handleDislike); // Important to remove previous listeners
            button.addEventListener('click', handleDislike);
        });
    }

    function handleLike() {
        const commentId = this.getAttribute('data-comment-id');
        fetch(`/comment/like/${commentId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken'),
            },
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errorData => { throw errorData.error; });
            }
            return response.json();
        })
        .then(data => {
            if (data.liked !== undefined) {
                this.classList.toggle('liked', data.liked);
                this.innerHTML =                 this.innerHTML = `<svg class="wcc_UpvoteIcon__root" style="color: ${data.liked ? 'rgb(144, 61, 216)' : '#bbbbbb'};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg><span style="color: ${data.liked ? 'rgb(144,61,216)' : ''};">${data.likes_count}</span>`;

                // Update the dislike button if it was previously liked
                const dislikeButton = document.querySelector(`.comment_dislike[data-comment-id="${commentId}"]`);
                if (dislikeButton) {
                    dislikeButton.classList.remove('disliked');
                    dislikeButton.innerHTML = `<svg class="wcc_DownvoteIcon__root" style="color: #bbbbbb;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.dislikes_count}`;
                }
            }
        })
        .catch(error => {
            if (error === 'شما نمیتوانید به دیدگاه خود واکنش دهید.') {
                alert('شما نمیتوانید به دیدگاه خود واکنش دهید.'); // User-friendly message for self-reaction
            } else if (error === 'User not authenticated') {
                alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
            } else {
                alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
            }
        });
    }

    function handleDislike() {
        const commentId = this.getAttribute('data-comment-id');
        fetch(`/comment/dislike/${commentId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken'),
            },
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errorData => { throw errorData.error; });
            }
            return response.json();
        })
        .then(data => {
            if (data.disliked !== undefined) {
                this.classList.toggle('disliked', data.disliked);
                this.innerHTML = `<svg class="wcc_DownvoteIcon__root" style="color: ${data.disliked ? 'rgb(144,61,216)' : '#bbbbbb'};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg><span style="color: ${data.disliked ? 'rgb(144,61,216)' : ''};">${data.dislikes_count}</span>`;

                // Update the like button if it was previously disliked
                const likeButton = document.querySelector(`.comment_like[data-comment-id="${commentId}"]`);
                if (likeButton) {
                    likeButton.classList.remove('liked');
                    likeButton.innerHTML = `<svg class="wcc_UpvoteIcon__root" style="color: #bbbbbb;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.likes_count}`;
                }
            }
        })
        .catch(error => {
            if (error === 'شما نمیتوانید به دیدگاه خود واکنش دهید.') {
                alert('شما نمیتوانید به دیدگاه خود واکنش دهید.'); // User-friendly message for self-reaction
            } else if (error === 'User not authenticated') {
                alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
            } else {
                alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
            }
        });
    }

    function setupEditFormListeners() {
        const editForms = document.querySelectorAll('.edit_form');
        editForms.forEach(form => {
            const editInput = form.querySelector('textarea[name="body"]'); // Get the textarea field in the edit form
            const editSubmitButton = form.querySelector('#submitEditButton'); // Get the submit button in the edit form
    
            // Function to update button state for edit form
            function updateEditButtonState() {
                if (editInput.value.trim() !== '') {
                    editSubmitButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                    editSubmitButton.classList.remove('disabled'); // Remove disabled class
                } else {
                    editSubmitButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                    editSubmitButton.classList.add('disabled'); // Add disabled class
                }
            }
    
            // Initial check on page load for edit form
            updateEditButtonState();
    
            // Add input event listener for edit form
            editInput.addEventListener('input', updateEditButtonState);
    
            // Prevent form submission on Enter key press for edit form
            editInput.addEventListener('keydown', function(event) {
                if (event.key === 'Enter') {
                    event.preventDefault(); // Prevent form submission
                    // Insert a line break
                    const start = this.selectionStart;
                    const end = this.selectionEnd;
                    this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                    this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
                }
            });
        });
    }






    // Function to get CSRF token
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }
});




function toggleReplies(event, commentId) {
    const repliesSection = document.getElementById('replies-' + commentId);
    const button = event.currentTarget; // Get the button that was clicked

    if (repliesSection) {
        if (repliesSection.style.display === 'none' || repliesSection.style.display === '') {
            repliesSection.style.display = 'block'; // Show replies
            button.style.display = 'block'; // Hide the button when replies are shown
        } else {
            repliesSection.style.display = 'none'; // Hide replies
            button.style.display = 'block'; // Show the button again when replies are hidden
        }
    }
}
















document.addEventListener('DOMContentLoaded', function() {
    // Load more replies functionality
    document.querySelectorAll('.more').forEach(button => {
        button.addEventListener('click', function () {
            const commentId = this.getAttribute('data-comment-id');
            let offset = parseInt(this.getAttribute('data-offset'), 10);
            const nextPage = Math.ceil(offset / 10) + 1;

            // Show the loader
            const loader = this.nextElementSibling; // Assuming loader is the next sibling
            loader.style.display = 'block';
            this.style.display = 'none'; // Optionally hide the button while loading




            fetch(`/load_replies/${commentId}/?page=${nextPage}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                .then(data => {
                    const replyList = document.getElementById(`reply-list-${commentId}`);
                    const csrfToken = getCookie('csrftoken');
                    data.replies.forEach(reply => {
                        const isAuthor = reply.author_id === currentUserId;
                        const likedClass = reply.user_liked ? 'liked' : '';
                        const dislikedClass = reply.user_disliked ? 'disliked' : '';
                        const replyHtml = `
                        <li class="comment_item comment_item_replied">
                            <div class="comment_item_cont">
                                <svg class="wcc_BottomLeftCornerIcon__root wcc_CommentItem__corner" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="7" height="7" fill="none"><path d="M1 0.5V7.5H8" stroke="currentColor"></path></svg>
                                <div class="comment_item_header">
                                    <div class="comment_item_header_username">
                                        <span class="comment_item_header_name">${reply.username}</span>
                                    </div>
                                    <time class="comment_item_header_created">${reply.created || "تاریخی ثبت نشده است"}</time>
                                </div>
                                ${isAuthor ? `
                                <button class="comment_menu" onclick="toggleMenu(event)">
                                    <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                        <circle cx="1" cy="5.5" r="1"></circle>
                                        <circle cx="1" cy="10.5" r="1"></circle>
                                        <circle cx="1" cy="15.5" r="1"></circle>
                                    </svg>
                                </button>
                                <div class="dropdown_menu" style="display: none;">
                                    <button class="edit_option" onclick="toggleEdit(event)">ویرایش</button>
                                    <form action="/delete_reply/${reply.id}/" method="POST">
                                        <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                                        <button type="button" class="delete_option" onclick="confirmDelete(event)">حذف</button>
                                    </form>
                                    <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                </div>
                                ` : `
                                <button class="comment_menu" onclick="toggleMenu(event)">
                                    <svg class="wcc_VerticalDots__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 17" fill="currentColor">
                                        <circle cx="1" cy="5.5" r="1"></circle>
                                        <circle cx="1" cy="10.5" r="1"></circle>
                                        <circle cx="1" cy="15.5" r="1"></circle>
                                    </svg>
                                </button>
                                <div class="dropdown_menu" style="display: none;">
                                    <button class="report_option" onclick="openReportModal(event, '${reply.id}', 'reply')">گزارش</button>
                                    <button class="cancel_option" onclick="toggleMenu(event)">لغو</button>
                                </div>
                        `}
                                <div class="comment_body">
                                    <div class="comment_tx_cont">
                                        <p class="tx_cont">
                                            <span class="comment_text">${reply.body}</span>
                                        </p>
                <form class="comment_form_folder edit_form edit_form_reply" style="display: none;" method="POST" action="/reply/${reply.id}/edit/" onsubmit="return submitEdit(event, this);">
                    <input type="hidden" name="csrfmiddlewaretoken" value="${csrfToken}"> <!-- CSRF token -->
                    <div class="form_group">
                    <textarea id="editCommentInput" name="body" class="comment_form" placeholder=" دیدگاه خود را وارد کنید" required maxlength="500">${reply.body}</textarea>
                        <div class="button_group">
                            <button type="button" class="button_cancle_form" onclick="cancelEdit(event)">
                                <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="34" height="34" viewBox="0 0 122.881 122.88" enable-background="new 0 0 122.881 122.88" xml:space="preserve" fill="currentColor"><g><path fill-rule="evenodd" clip-rule="evenodd" d="M61.44,0c33.933,0,61.441,27.507,61.441,61.439 c0,33.933-27.508,61.44-61.441,61.44C27.508,122.88,0,95.372,0,61.439C0,27.507,27.508,0,61.44,0L61.44,0z M81.719,36.226 c1.363-1.363,3.572-1.363,4.936,0c1.363,1.363,1.363,3.573,0,4.936L66.375,61.439l20.279,20.278c1.363,1.363,1.363,3.573,0,4.937 c-1.363,1.362-3.572,1.362-4.936,0L61.44,66.376L41.162,86.654c-1.362,1.362-3.573,1.362-4.936,0c-1.363-1.363-1.363-3.573,0-4.937 l20.278-20.278L36.226,41.162c-1.363-1.363-1.363-3.573,0-4.936c1.363-1.363,3.573-1.363,4.936,0L61.44,56.504L81.719,36.226 L81.719,36.226z"/></g></svg>
                            </button>
                            <button type="submit" id="submitEditButton" class="button_form">
                                    <svg xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 511 512.32" width="18" height="18">
                                    <path fill="#fff" d="M9.72 185.88L489.19 1.53c3.64-1.76 7.96-2.08 12.03-.53 7.83 2.98 11.76 11.74 8.78 19.57L326.47 502.56h-.02c-1.33 3.49-3.94 6.5-7.57 8.25-7.54 3.63-16.6 .47-20.23-7.06l-73.78-152.97 146.67-209.97-209.56 146.3L8.6 213.64a15.117 15.117 0 01-7.6-8.25c-2.98-7.79 .93-16.53 8.72-19.51z"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                </form>
                                    </div>
                                </div>
                                <div class="comment_item_action">
                                        <div class="comment_reaction">
                                            <button class="reply_like ${likedClass}" data-reply-id="${reply.id}">
                                                    <svg class="wcc_UpvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${reply.likes_count}
                                            </button>
                                            <button class="reply_dislike ${dislikedClass}" data-reply-id="${reply.id}">
                                                    <svg class="wcc_DownvoteIcon__root" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${reply.dislikes_count}
                                            </button>
                                        </div>
                                </div>
                            </div>
                        </li>`;
                        replyList.innerHTML += replyHtml;
                    });

                    setupEditFormListeners();
                    setupLikeDislikeButtons();

                    // Update offset and check if there are more replies
                    offset += data.replies.length;
                    this.setAttribute('data-offset', offset);

                    // Hide the button if no more replies
                    if (data.replies.length < 10 || !data.has_next) {
                        this.style.display = 'none';
                    } else {
                        this.style.display = 'block'; // Show button if more replies are available
                    }

                    // Hide the loader
                    loader.style.display = 'none';
                })
                .catch(error => {
                    console.error('Error loading replies:', error);
                    loader.style.display = 'none'; // Hide loader on error
                });
        });
    });


    function setupLikeDislikeButtons() {
        const likeButtons = document.querySelectorAll('.reply_like');
        const dislikeButtons = document.querySelectorAll('.reply_dislike');

        likeButtons.forEach(button => {
            button.removeEventListener('click', handleLike); // Important to remove previous listeners
            button.addEventListener('click', handleLike);
        });

        dislikeButtons.forEach(button => {
            button.removeEventListener('click', handleDislike); // Important to remove previous listeners
            button.addEventListener('click', handleDislike);
        });
    }

    function handleLike() {
        const replyId = this.getAttribute('data-reply-id');
        fetch(`/reply/like/${replyId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken'),
            },
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errorData => { throw errorData.error; });
            }
            return response.json();
        })
        .then(data => {
            if (data.liked !== undefined) {
                this.classList.toggle('liked', data.liked);
                this.innerHTML = `<svg class="wcc_UpvoteIcon__root" style="color: ${data.liked ? 'rgb(144, 61, 216)' : '#bbbbbb'};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg><span style="color: ${data.liked ? 'rgb(144,61,216)' : ''};">${data.likes_count}</span>`;

                // Update the dislike button if it was previously liked
                const dislikeButton = document.querySelector(`.reply_dislike[data-reply-id="${replyId}"]`);
                if (dislikeButton) {
                    dislikeButton.classList.remove('disliked');
                    dislikeButton.innerHTML = `<svg class="wcc_DownvoteIcon__root" style="color: #bbbbbb;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg>${data.dislikes_count}`;
                }
            }
        })
        .catch(error => {
            if (error === 'شما نمیتوانید به پاسخ خود واکنش دهید.') {
                alert('شما نمیتوانید به دیدگاه خود واکنش دهید.'); // User-friendly message for self-reaction
            } else if (error === 'User not authenticated') {
                alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
            } else {
                alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
            }
        });
    }

    function handleDislike() {
        const replyId = this.getAttribute('data-reply-id');
        fetch(`/reply/dislike/${replyId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken'),
            },
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errorData => { throw errorData.error; });
            }
            return response.json();
        })
        .then(data => {
            if (data.disliked !== undefined) {
                this.classList.toggle('disliked', data.disliked);
                this.innerHTML = `<svg class="wcc_DownvoteIcon__root" style="color: ${data.disliked ? 'rgb(144,61,216)' : '#bbbbbb'};" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.34781 1.62245L0.0158577 5.76277C-0.0985823 6.48787 0.418509 7.16574 1.17481 7.28191C1.24803 7.29638 1.32225 7.30532 1.39703 7.30851H4.72712L4.31969 8.94862L4.31958 8.95926C4.20881 9.82011 4.59513 10.4966 5.6112 10.5C5.76864 10.4998 5.85786 10.4122 5.96563 10.266L7.91345 7.28426C7.95234 7.23511 7.98167 7.17968 8 7.12053V0.901064C8 0.67766 7.71012 0.5 7.47669 0.5H2.71231C2.03012 0.499468 1.56702 0.964149 1.34781 1.62245ZM10.5 7.2C10.7761 7.2 11 6.97614 11 6.7V1.2C11 0.923858 10.7761 0.7 10.5 0.7H9.7C9.42386 0.7 9.2 0.923858 9.2 1.2V6.7C9.2 6.97614 9.42386 7.2 9.7 7.2H10.5Z"></path></svg><span style="color: ${data.disliked ? 'rgb(144,61,216)' : ''};">${data.dislikes_count}</span>`;
    
                // Update the like button if it was previously disliked
                const likeButton = document.querySelector(`.reply_like[data-reply-id="${replyId}"]`);
                if (likeButton) {
                    likeButton.classList.remove('liked');
                    likeButton.innerHTML = `<svg class="wcc_UpvoteIcon__root" style="color: #bbbbbb;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.65217 8.87755L10.9841 4.73723C11.0986 4.01213 10.5815 3.33426 9.82517 3.21809C9.75195 3.20362 9.67773 3.19468 9.60295 3.19149H6.27286L6.68028 1.55138L6.6804 1.54074C6.79117 0.679894 6.40485 0.00340426 5.38878 0C5.23134 0.000212766 5.14212 0.0877659 5.03435 0.234043L3.08653 3.21574C3.04764 3.26489 3.01831 3.32032 2.99998 3.37947V9.59894C2.99998 9.82234 3.28986 10 3.52329 10H8.28767C8.96986 10.0005 9.43296 9.53585 9.65217 8.87755ZM0.5 3.3C0.223858 3.3 0 3.52386 0 3.8V9.3C0 9.57615 0.223858 9.8 0.5 9.8H1.3C1.57614 9.8 1.8 9.57615 1.8 9.3V3.8C1.8 3.52386 1.57614 3.3 1.3 3.3H0.5Z"></path></svg>${data.likes_count}`;
                }
            }
        })
        .catch(error => {
            if (error === 'شما نمیتوانید به پاسخ خود واکنش دهید.') {
                alert('شما نمیتوانید به دیدگاه خود واکنش دهید.'); // User-friendly message for self-reaction
            } else if (error === 'User not authenticated') {
                alert('شما باید وارد حساب کاربری خود شوید.'); // User-friendly message for unauthenticated users
            } else {
                alert('مشکلی پیش آمد دوباره امتحان کنید.'); // Generic error message
            }
        });
    }


    function setupEditFormListeners() {
        const editForms = document.querySelectorAll('.edit_form');
        editForms.forEach(form => {
            const editInput = form.querySelector('textarea[name="body"]'); // Get the textarea field in the edit form
            const editSubmitButton = form.querySelector('#submitEditButton'); // Get the submit button in the edit form
    
            // Function to update button state for edit form
            function updateEditButtonState() {
                if (editInput.value.trim() !== '') {
                    editSubmitButton.style.backgroundColor = 'rgb(144, 61, 216)'; // Change to purple
                    editSubmitButton.classList.remove('disabled'); // Remove disabled class
                } else {
                    editSubmitButton.style.backgroundColor = '#e0e0e0'; // Change back to default
                    editSubmitButton.classList.add('disabled'); // Add disabled class
                }
            }
    
            // Initial check on page load for edit form
            updateEditButtonState();
    
            // Add input event listener for edit form
            editInput.addEventListener('input', updateEditButtonState);
    
            // Prevent form submission on Enter key press for edit form
            editInput.addEventListener('keydown', function(event) {
                if (event.key === 'Enter') {
                    event.preventDefault(); // Prevent form submission
                    // Insert a line break
                    const start = this.selectionStart;
                    const end = this.selectionEnd;
                    this.value = this.value.substring(0, start) + "\n" + this.value.substring(end);
                    this.selectionStart = this.selectionEnd = start + 1; // Move the cursor after the new line
                }
            });
        });
    }
    


    // Function to get CSRF token
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }
});




































































let currentIndex = 0;
const banners = document.querySelectorAll('._largeBanner');
const buttons = document.querySelectorAll('#mainBannerPagination button');
let autoRotateInterval;

// Function to show the current banner
function showBanner(index) {
    banners.forEach((banner, i) => {
        if (i === index) {
            banner.classList.add('active'); // Add active class to show the banner
            buttons[i].style.backgroundColor = 'white'; // Change button color to white
        } else {
            banner.classList.remove('active'); // Remove active class to hide the banner
            buttons[i].style.backgroundColor = ''; // Reset button color
        }
    });
    currentIndex = index;
}


// Function to go to the next banner
function nextBanner() {
    currentIndex = (currentIndex + 1) % banners.length;
    showBanner(currentIndex);
}

// Function to start auto-rotation
function startAutoRotate() {
    autoRotateInterval = setInterval(nextBanner, 5000); // Change banner every 5 seconds
}

// Function to stop auto-rotation
function stopAutoRotate() {
    clearInterval(autoRotateInterval);
}

// Add event listeners to buttons
buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
        stopAutoRotate(); // Stop auto-rotation when a button is clicked
        showBanner(index);
    });
});

// Add mouse enter and leave events to banners
banners.forEach(banner => {
    banner.addEventListener('mouseenter', stopAutoRotate); // Stop on hover
    banner.addEventListener('mouseleave', startAutoRotate); // Resume on leave
});

// Start auto-rotation initially
startAutoRotate();
showBanner(currentIndex);












//mobile version
document.addEventListener("DOMContentLoaded", function () {
    const weekdayTabs = document.querySelectorAll('#weekdayList li'); // All weekday tabs
    const dailyPanels = document.querySelectorAll('.daily_list .flick-ct'); // All comic panels

    // Get today's day name dynamically in Persian
    const currentDay = new Date().toLocaleString('fa-IR', { weekday: 'long' }).trim();

    // Find the index of the current day in the weekday tabs
    let activeTabIndex = Array.from(weekdayTabs).findIndex(tab =>
        tab.getAttribute('data-update-schedule') === currentDay
    );

    // If no match is found, fallback to the first tab
    if (activeTabIndex === -1) activeTabIndex = 0;

    // Function to activate a specific tab and panel
    function activateTab(index) {
        // Remove 'on' class from all tabs and hide all panels
        weekdayTabs.forEach((tab, i) => {
            tab.classList.toggle('on', i === index); // Add 'on' class to active tab
        });

        dailyPanels.forEach((panel, i) => {
            panel.classList.toggle('active', i === index); // Show only the active panel
        });
    }

    // Initialize by activating the current day
    activateTab(activeTabIndex);

    // Handle clicks on weekday tabs
    weekdayTabs.forEach((tab, index) => {
        tab.addEventListener('click', function () {
            activeTabIndex = index; // Set the clicked tab as the active one
            activateTab(activeTabIndex); // Update active tab and panel
        });
    });

    // Swipe functionality for navigating days
    let startX = 0;

    document.querySelector('.daily_list').addEventListener('touchstart', function (e) {
        startX = e.touches[0].clientX; // Capture the starting X position
    });

    document.querySelector('.daily_list').addEventListener('touchend', function (e) {
        const endX = e.changedTouches[0].clientX; // Capture the ending X position
        const deltaX = endX - startX;

        if (deltaX < -50 && activeTabIndex > 0) {
            // Swipe left: Show previous day
            activeTabIndex -= 1;
            activateTab(activeTabIndex);
        } else if (deltaX > 50 && activeTabIndex < weekdayTabs.length - 1) {
            // Swipe right: Show next day
            activeTabIndex += 1;
            activateTab(activeTabIndex);
        }
    });
});

























document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('#dailyTab button');
    const comicItems = document.querySelectorAll('#daily_tab_panel0 li');

    // Function to get today's day in Persian
    function getTodayInPersian() {
        const days = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];
        const today = new Date();
        const dayIndex = (today.getDay() + 1) % 7; // Adjusting to make Saturday = 0, Sunday = 1, ..., Friday = 6
        return days[dayIndex];
    }

    // Set the active button and display comics for today
    const today = getTodayInPersian();
    buttons.forEach(button => {
        const buttonDay = button.getAttribute('data-weekday');
        if (buttonDay === today) {
            button.setAttribute('aria-selected', 'true');
            button.style.backgroundColor = 'rgb(144, 61, 216)'; // Active background color
            button.style.color = '#fff'; // Active text color

            // Show comics for today
            comicItems.forEach(item => {
                const comicDay = item.getAttribute('data-day');
                if (comicDay === today) {
                    item.style.display = 'block'; // Show the comic
                } else {
                    item.style.display = 'none'; // Hide the comic
                }
            });
        } else {
            button.setAttribute('aria-selected', 'false');
            button.style.backgroundColor = ''; // Reset background color
            button.style.color = ''; // Reset text color
        }
    });

    // Add click event listeners to buttons
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            const selectedDay = this.getAttribute('data-weekday');

            // Update the aria-selected attribute for the buttons
            buttons.forEach(btn => {
                btn.setAttribute('aria-selected', 'false');
                // Reset styles for all buttons
                btn.style.backgroundColor = ''; // Reset background color
                btn.style.color = ''; // Reset text color
            });
            this.setAttribute('aria-selected', 'true');
            // Set styles for the clicked button
            this.style.backgroundColor = 'rgb(144, 61, 216)'; // Active background color
            this.style.color = '#fff'; // Active text color

            // Filter comics based on the selected day
            comicItems.forEach(item => {
                const comicDay = item.getAttribute('data-day');
                if (comicDay === selectedDay) {
                    item.style.display = 'block'; // Show the comic
                } else {
                    item.style.display = 'none'; // Hide the comic
                }
            });
        });
    });
});







document.addEventListener('DOMContentLoaded', function() {
    let currentSlide = 0;
    const slides = document.querySelectorAll('._hotAndNewSection');
    const totalSlides = slides.length;

    // Function to show the current slide
    function showSlide(index) {
        slides.forEach((slide, i) => {
            // Adjust the transform to slide right-to-left
            slide.style.transform = `translateX(${(i - index) * -100}%)`;
            slide.style.transition = 'transform 0.3s ease'; // Smooth transition
        });
        updatePagination(); // Update pagination whenever a slide is shown
    }

    function updatePagination() {
        const pagination = document.getElementById('hotAndNewPagination');
        pagination.innerHTML = ''; // Clear existing pagination
        for (let i = 0; i < totalSlides; i++) {
            const button = document.createElement('button');
            button.setAttribute('type', 'button');
            button.classList.add('ico_pg');
            button.innerHTML = `<span class="blind">${i + 1}</span>`;
            button.addEventListener('click', () => {
                currentSlide = i;
                showSlide(currentSlide);
            });
            // Set aria-current based on the current slide
            if (i === currentSlide) {
                button.setAttribute('aria-current', 'true');
            } else {
                button.setAttribute('aria-current', 'false');
            }
            pagination.appendChild(button);
        }
    }

    // Event listener for the previous button
    document.querySelector('.ico_prev').addEventListener('click', () => {
        currentSlide = (currentSlide > 0) ? currentSlide - 1 : totalSlides - 1; // Loop to last slide
        showSlide(currentSlide);
    });

    // Event listener for the next button
    document.querySelector('.ico_next').addEventListener('click', () => {
        currentSlide = (currentSlide < totalSlides - 1) ? currentSlide + 1 : 0; // Loop to first slide
        showSlide(currentSlide);
    });

    // Initialize the first slide
    showSlide(currentSlide);
});








document.addEventListener('DOMContentLoaded', function() {
    const genreButton = document.getElementById('genreButton');
    const genreList = document.getElementById('genreList');
    const comicList = document.querySelector('.right_area .lst_type1._titleListArea'); // Assuming this is the list of comics

    genreButton.addEventListener('click', function() {
        const isExpanded = genreButton.getAttribute('aria-expanded') === 'true';
        genreButton.setAttribute('aria-expanded', !isExpanded);
        genreList.style.display = isExpanded ? 'none' : 'block';
    });

    const filterItems = document.querySelectorAll('._filterItem');
    filterItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault(); // Prevent the default link behavior
            const selectedGenre = this.getAttribute('data-filter');

                    // Remove the 'selected' class from all items
                filterItems.forEach(i => i.classList.remove('selected'));

                // Add the 'selected' class to the clicked item
                this.classList.add('selected');

            // Make an AJAX request to fetch the comics for the selected genre
            fetch(window.location.href + '?genre=' + selectedGenre, {
                method: 'GET',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest' // Indicate that this is an AJAX request
                }
            })
            .then(response => response.json())
            .then(data => {
                // Clear the current comic list
                comicList.innerHTML = '';

                // Populate the comic list with the new data
                data.top_genre_comics.forEach(comic => {
                    const listItem = document.createElement('li');
                    listItem.innerHTML = `
                        <a href="/comic/${comic.id}" class="NPI=a:list,i:${comic.id},g:en_en">
                            <div class="pic_area">
                                <img src="${comic.image_url}" alt="${comic.title}" width="80" height="80">
                            </div>
                            <span class="num_area">
                                <span class="blind">ranking</span>
                                <span class="ico_n1">${comicList.children.length + 1}</span>
                            </span>
                            <div class="info_area">
                                <p class="genre">${comic.genre}</p>
                                <p class="subj">${comic.title}</p>
                            </div>
                        </a>
                    `;
                    comicList.appendChild(listItem);
                });

                // Update the button text to the selected genre
                genreButton.innerHTML = selectedGenre + '<span class="ico_chk"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" image-rendering="optimizeQuality" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 512 459.53"><path fill-rule="nonzero" d="M9.38 212.26l91.05-1.2c1.9-.01 3.69.53 5.19 1.49 32.96 19.01 62.2 42.95 87.35 71.5 33.32-54.09 68.94-103.63 106.55-149.04C339.7 86.5 382.32 42.5 426.98 2.46a9.464 9.464 0 016.33-2.41L502.67 0c8.53 0 12.23 9.31 6.73 16.26-61.47 68.29-117.32 139.05-167.78 212a2075.014 2075.014 0 00-135.99 226.12c-2.4 4.65-8.14 6.49-12.79 4.09a9.476 9.476 0 01-4.35-4.63C146.26 363.35 86.92 286.45 4.14 229.6c-7.67-5.25-3.96-17.2 5.24-17.34z"/></svg></span>'; // Update button text
                genreList.style.display = 'none'; // Close the genre list
                genreButton.setAttribute('aria-expanded', 'false'); // Update button state
            })
            .catch(error => console.error('Error fetching comics:', error));
        });
    });
    document.addEventListener('click', function(event) {
        const isClickInside = genreButton.contains(event.target) || genreList.contains(event.target);
        if (!isClickInside) {
            genreList.style.display = 'none'; // Close the genre list
            genreButton.setAttribute('aria-expanded', 'false'); // Update button state
        }
    });
});






document.addEventListener('DOMContentLoaded', function() {
    // Get the current day of the week
    const daysOfWeek = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];
    const today = new Date();
    const currentDayIndex = today.getDay(); // getDay() returns 0 for Sunday, 1 for Monday, etc.
    
    // Adjust the index to match your Persian days
    const adjustedDayIndex = (currentDayIndex + 1) % 7; // Shift the index to match your array
    const currentDay = daysOfWeek[adjustedDayIndex];

    // Function to set the "on" class
    function setActiveDay(day) {
        // Remove "on" class from all sections
        document.querySelectorAll('.daily_section').forEach(section => {
            section.classList.remove('on');
        });
        // Add "on" class to the selected day section
        const activeSection = document.getElementById(`section-${day}`);
        if (activeSection) {
            activeSection.classList.add('on');
        }
    }

    // Set the current day as active on page load
    setActiveDay(currentDay);

    // Add click event listeners to weekday links
    document.querySelectorAll('._weekdaySelect').forEach(link => {
        link.addEventListener('click', function(event) {
            event.preventDefault(); // Prevent default link behavior
            const selectedDay = this.getAttribute('data-weekday');
            setActiveDay(selectedDay);
        });
    });
});








function validateForm() {
    const fileInput = document.getElementById('test_file');
    const errorMessage = document.getElementById('error-message');

    if (!fileInput.value) {
        errorMessage.style.display = 'block'; // Show error message
        fileInput.focus(); // Focus on the file input
        return false; // Prevent form submission
    }

    errorMessage.style.display = 'none'; // Hide error message
    return true; // Allow form submission
}

function clearErrorMessage() {
    const errorMessage = document.getElementById('error-message');
    errorMessage.style.display = 'none'; // Hide error message when a file is selected
}

function handleFileSelect() {
    const fileInput = document.getElementById('test_file');
    const fileNameDisplay = document.getElementById('file-name');
    const deleteButton = document.getElementById('delete-file-button');
    const fileUploadLabel = document.getElementById('file-upload-label');
    const fileCont = document.querySelector('.file-cont'); // Select the new div

    // Clear the error message
    clearErrorMessage();

    // Get the name of the selected file
    const fileName = fileInput.files[0] ? fileInput.files[0].name : '';
    if (fileName) {
        // Hide the file upload label and show the file name and delete button
        fileUploadLabel.style.display = 'none'; // Hide the "انتخاب فایل" label
        fileNameDisplay.textContent = `فایل انتخاب شده: ${fileName}`; // Display the file name
        deleteButton.style.display = 'inline'; // Show the delete button
        fileCont.style.display = 'block'; // Show the file-cont div
    } else {
        // Reset the display if no file is selected
        fileNameDisplay.textContent = ''; // Clear the file name display
        deleteButton.style.display = 'none'; // Hide the delete button
        fileUploadLabel.style.display = 'block'; // Show the "انتخاب فایل" label            fileCont.style.display = 'none'; // Hide the file-cont div if no file is selected
    }
}

function deleteFile() {
    const fileInput = document.getElementById('test_file');
    const fileNameDisplay = document.getElementById('file-name');
    const deleteButton = document.getElementById('delete-file-button');
    const fileUploadLabel = document.getElementById('file-upload-label');
    const fileCont = document.querySelector('.file-cont'); // Select the new div

    // Clear the file input
    fileInput.value = '';
    fileNameDisplay.textContent = ''; // Clear the file name display
    deleteButton.style.display = 'none'; // Hide the delete button
    fileUploadLabel.style.display = 'block'; // Show the "انتخاب فایل" label
    fileCont.style.display = 'none'; // Hide the file-cont div
}


























































document.addEventListener('DOMContentLoaded', function() {
    const trigger = document.getElementById('rating-popup-trigger');
    const popup = document.getElementById('rating-popup');
    const overlay = document.getElementById('overlay');
    const closePopup = document.getElementById('close-popup');
    const send = document.getElementById('send');

    trigger.addEventListener('click', function(event) {
        event.preventDefault(); // Prevent default anchor behavior
        
        // Get the button's position
        const rect = trigger.getBoundingClientRect();
        

        // popup.style.top = `${rect.bottom + window.scrollY}px`; // Position below button
        // popup.style.left = `${rect.left}px`; // Align with button
        
        overlay.style.display = 'block'; // Show overlay
        popup.style.display = 'block'; // Show popup
    });

    closePopup.addEventListener('click', function() {
        overlay.style.display = 'none'; // Hide overlay
        popup.style.display = 'none'; // Hide popup
    });

    overlay.addEventListener('click', function() {
        overlay.style.display = 'none'; // Hide overlay
        popup.style.display = 'none'; // Hide popup
    });
    send.addEventListener('click', function() {
        overlay.style.display = 'none'; // Hide overlay
        popup.style.display = 'none'; // Hide popup
    });
});







const toolbar = document.querySelector('.toolbar');
const container = document.querySelector('.container-episode'); // Assuming this is the parent container

// Show toolbar on page load
window.addEventListener('load', function() {
    toolbar.classList.remove('hidden'); // Show the toolbar immediately
});

let lastScrollTop = 0;

// Scroll event to hide toolbar
window.addEventListener('scroll', function() {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    if (scrollTop > lastScrollTop) {
        // Scroll Down: Hide toolbar
        toolbar.classList.add('hidden');
    } else if (scrollTop === 0) {
        // At the top of the page: Show toolbar
        toolbar.classList.remove('hidden');
    } else if (scrollTop < lastScrollTop) {
        // Scroll Up: Hide toolbar
        toolbar.classList.add('hidden');
    }

    lastScrollTop = scrollTop <= 0 ? 0 : scrollTop; // For Mobile or negative scrolling
});

// Mouse enter event to show toolbar
container.addEventListener('mouseenter', function() {
    // Show toolbar when mouse enters the container
    toolbar.classList.remove('hidden');
});

// Mouse leave event to hide toolbar
container.addEventListener('mouseleave', function() {
    // Hide toolbar when mouse leaves the container
    toolbar.classList.remove('hidden');
});









const episodeWidth = 122; // Width of each episode item plus margin
const visibleItems = 9; // Number of visible items



// Get the current episode number from the Django context
const currentEpisodeNumber = window.currentEpisodeNumber;

console.log("Current Episode Number:", currentEpisodeNumber); // For debugging purposes

// Get all episode items once
const allEpisodes = document.querySelectorAll('.episode-item');

function showEpisode(index) {
    const episodeList = document.getElementById('episode-list');
    const totalEpisodes = document.querySelectorAll('.episode-item').length;

    // Ensure we don't go beyond the bounds
    if (index < 0) {
        currentIndex = 0;
    } else if (index > totalEpisodes - visibleItems) {
        currentIndex = totalEpisodes - visibleItems;
    } else {
        currentIndex = index;
    }

    // Calculate translation based on index
    const translateX = -currentIndex * episodeWidth;

    // Special case for fewer than visible items
    if (totalEpisodes <= visibleItems) {
        // If there are fewer episodes than visible items, center them
        episodeList.style.transform = 'translateX(0)';
    } else {
        episodeList.style.transform = `translateX(${translateX}px)`;
    }

    // Hide/show buttons based on current index
    updateButtons();
}


function scrollToCurrentEpisode() {
    const allEpisodes = document.querySelectorAll('.episode-item');
    let currentEpisodeIndex = -1;

    // Find the index of the current episode based on the episode number
    allEpisodes.forEach((episode, index) => {
        const href = episode.querySelector('a').getAttribute('href');
        console.log(`Checking Episode ${index + 1}: ${href}`); // Log each episode's href

        // Use a more precise check for matching href
        if (href.includes(`/episode/${currentEpisodeNumber}/`)) {
            currentEpisodeIndex = index; // Set currentEpisodeIndex to the position of the episode
            console.log(`Found Current Episode at Index: ${currentEpisodeIndex}`); // Log found index
            return; // Exit loop once found
        }
    });

    console.log("Total Episodes: ", allEpisodes.length); // Log total episodes
    console.log("Current Episode Index: ", currentEpisodeIndex); // Log current episode index

    // Calculate the index to center the current episode
    if (currentEpisodeIndex !== -1) {
        let centerIndex;

        if (allEpisodes.length <= visibleItems) {
            centerIndex = 0; // If there are fewer than or equal to visible items, start at 0
        } else {
            centerIndex = currentEpisodeIndex - Math.floor(visibleItems / 2);
            centerIndex = Math.max(centerIndex, 0); // Ensure we don't go below 0
            centerIndex = Math.min(centerIndex, allEpisodes.length - visibleItems); // Ensure we don't exceed bounds
        }

        console.log("Calculated Center Index: ", centerIndex); // Log calculated center index
        showEpisode(centerIndex);
    } else {
        console.error("Current Episode not found!"); // Error if not found
    }
}


function showNextEpisodes() {
    const totalEpisodes = allEpisodes.length;
    if (currentIndex + visibleItems < totalEpisodes) {
        showEpisode(currentIndex + visibleItems);
    } else {
        showEpisode(totalEpisodes - visibleItems); // Show last set of episodes without empty space
    }
}

function showPreviousEpisodes() {
    if (currentIndex - visibleItems >= 0) {
        showEpisode(currentIndex - visibleItems);
    } else {
        showEpisode(0); // Show first set of episodes
    }
}

function updateButtons() {
    const totalEpisodes = allEpisodes.length;
    const prevButton = document.querySelector('.slide_prev');
    const nextButton = document.querySelector('.slide_next');

    // Hide buttons if there are fewer than 9 episodes
    if (totalEpisodes < 10) {
        prevButton.style.display = 'none';
        nextButton.style.display = 'none';
        return; // Exit the function early
    }

    // Show/hide previous button
    if (currentIndex === 0) {
        prevButton.style.display = 'none';
    } else {
        prevButton.style.display = 'inline-block';
    }

    // Show/hide next button
    if (currentIndex >= totalEpisodes - visibleItems) {
        nextButton.style.display = 'none';
    } else {
        nextButton.style.display = 'inline-block';
    }
}


// Initialize the current episode on page load
window.onload = function() {
    scrollToCurrentEpisode(); // Scroll to the current episode
    updateButtons(); // Update the buttons state
};





















    // Prevent image download on mobile
    document.querySelector('.image_list').addEventListener('touchstart', function(e) {
        e.preventDefault();
    });

    // Prevent dragging the image
    document.querySelector('.image_list').addEventListener('dragstart', function(e) {
        e.preventDefault();
    });













// mobile js
document.addEventListener('DOMContentLoaded', function () {
    const scrollLists = document.querySelectorAll('.scroll_list ul');

    scrollLists.forEach(scrollList => {
        let isDown = false;
        let startX;
        let scrollLeft;

        scrollList.addEventListener('mousedown', (e) => {
            isDown = true;
            scrollList.classList.add('active');
            startX = e.pageX - scrollList.offsetLeft;
            scrollLeft = scrollList.scrollLeft;
        });

        scrollList.addEventListener('mouseleave', () => {
            isDown = false;
            scrollList.classList.remove('active');
        });

        scrollList.addEventListener('mouseup', () => {
            isDown = false;
            scrollList.classList.remove('active');
        });

        scrollList.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - scrollList.offsetLeft;
            const walk = (x - startX) * 3; // The multiplier adjusts the scroll speed
            scrollList.scrollLeft = scrollLeft - walk;
        });

        // Touch support
        let touchStartX;
        let touchScrollLeft;

        scrollList.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].pageX - scrollList.offsetLeft;
            touchScrollLeft = scrollList.scrollLeft;
        });

        scrollList.addEventListener('touchmove', (e) => {
            const x = e.touches[0].pageX - scrollList.offsetLeft;
            const walk = (x - touchStartX) * 3;
            scrollList.scrollLeft = touchScrollLeft - walk;
        });
    });
});






  // Get the button
  const topButton = document.getElementById('_topBtn');

  // When the user scrolls the page, execute myFunction
  window.onscroll = function() {
    if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
      topButton.style.display = "block"; // Show the button
    } else {
      topButton.style.display = "none"; // Hide the button
    }
  };
  

