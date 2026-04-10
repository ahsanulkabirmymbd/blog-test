document.addEventListener('DOMContentLoaded', () => {
    const mediaModalElement = document.querySelector('[data-media-picker-modal]');
    const tinyMceEnabled = typeof window.tinymce !== 'undefined';
    let mediaModal = null;
    let mediaAlert = null;
    let mediaGrid = null;
    let mediaEmpty = null;
    let mediaSearch = null;
    let mediaFilter = null;
    let mediaSubtitle = null;
    let uploadForm = null;
    let uploadButton = null;
    let mediaItems = [];
    let activeTarget = null;

    const updateFeaturedPreview = (input) => {
        const wrapper = input.closest('.col-md-6') || input.parentElement;
        const previewContainer = wrapper.querySelector('[data-featured-image-preview]');
        const previewImage = wrapper.querySelector('[data-featured-image-preview-image]');
        const clearButton = wrapper.querySelector('[data-clear-featured-image]');
        const value = input.value.trim();

        if (!previewContainer || !previewImage || !clearButton) {
            return;
        }

        if (value) {
            previewImage.src = value;
            previewImage.classList.remove('d-none');
            previewContainer.classList.remove('d-none');
            clearButton.classList.remove('d-none');
        } else {
            previewImage.src = '';
            previewImage.classList.add('d-none');
            previewContainer.classList.add('d-none');
            clearButton.classList.add('d-none');
        }
    };

    document.querySelectorAll('[data-featured-image-input]').forEach((input) => {
        input.addEventListener('input', () => updateFeaturedPreview(input));
        updateFeaturedPreview(input);
    });

    document.querySelectorAll('[data-clear-featured-image]').forEach((button) => {
        button.addEventListener('click', () => {
            const wrapper = button.closest('.col-md-6') || button.parentElement;
            const input = wrapper.querySelector('[data-featured-image-input]');

            if (!input) {
                return;
            }

            input.value = '';
            updateFeaturedPreview(input);
        });
    });

    if (!mediaModalElement || typeof bootstrap === 'undefined') {
        initTinyMce(null);
        return;
    }

    mediaModal = new bootstrap.Modal(mediaModalElement);
    mediaAlert = mediaModalElement.querySelector('[data-media-alert]');
    mediaGrid = mediaModalElement.querySelector('[data-media-grid]');
    mediaEmpty = mediaModalElement.querySelector('[data-media-empty]');
    mediaSearch = mediaModalElement.querySelector('[data-media-search]');
    mediaFilter = mediaModalElement.querySelector('[data-media-filter]');
    mediaSubtitle = mediaModalElement.querySelector('[data-media-picker-subtitle]');
    uploadForm = mediaModalElement.querySelector('[data-media-upload-form]');
    uploadButton = mediaModalElement.querySelector('[data-media-upload-button]');

    const setAlert = (message, type) => {
        if (!message) {
            mediaAlert.className = 'alert d-none';
            mediaAlert.textContent = '';
            return;
        }

        mediaAlert.className = `alert alert-${type}`;
        mediaAlert.textContent = message;
    };

    const setActivePanel = (panelName) => {
        mediaModalElement.querySelectorAll('[data-media-panel]').forEach((panel) => {
            panel.classList.toggle('d-none', panel.dataset.mediaPanel !== panelName);
        });

        mediaModalElement.querySelectorAll('[data-media-tab]').forEach((button) => {
            const isActive = button.dataset.mediaTab === panelName;
            button.classList.toggle('btn-primary', isActive);
            button.classList.toggle('btn-outline-primary', !isActive);
        });
    };

    const insertMediaIntoEditor = (item) => {
        if (!activeTarget || activeTarget.type !== 'editor') {
            return;
        }

        const editor = activeTarget.editor;
        if (!editor) {
            return;
        }

        editor.focus();

        if (activeTarget.bookmark) {
            editor.selection.moveToBookmark(activeTarget.bookmark);
        }

        let html = '';
        if (item.mimetype.startsWith('image/')) {
            html = `<p><img src="${item.url}" alt="${item.original_name}"></p>`;
        } else if (item.mimetype.startsWith('video/')) {
            html = `<p><video controls><source src="${item.url}" type="${item.mimetype}"></video></p>`;
        } else {
            html = `<p><a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.original_name}</a></p>`;
        }

        editor.insertContent(html);
    };

    const applySelectedMedia = (item) => {
        if (!activeTarget) {
            return;
        }

        if (activeTarget.type === 'featured') {
            activeTarget.input.value = item.url;
            updateFeaturedPreview(activeTarget.input);
        } else if (activeTarget.type === 'editor') {
            insertMediaIntoEditor(item);
        }

        mediaModal.hide();
    };

    const renderMediaItems = () => {
        const query = (mediaSearch.value || '').trim().toLowerCase();
        const typeFilter = mediaFilter.value || '';

        const filteredItems = mediaItems.filter((item) => {
            const matchesSearch = !query || item.original_name.toLowerCase().includes(query);
            const matchesType = !typeFilter || item.mimetype.startsWith(typeFilter);
            return matchesSearch && matchesType;
        });

        mediaGrid.innerHTML = '';
        mediaEmpty.classList.toggle('d-none', filteredItems.length !== 0);

        filteredItems.forEach((item) => {
            const card = document.createElement('div');
            card.className = 'media-picker-card';

            let previewMarkup = '<i class="fas fa-file fa-3x text-muted"></i>';
            if (item.mimetype.startsWith('image/')) {
                previewMarkup = `<img src="${item.url}" alt="${item.original_name}">`;
            } else if (item.mimetype.startsWith('video/')) {
                previewMarkup = `<video muted><source src="${item.url}" type="${item.mimetype}"></video>`;
            }

            card.innerHTML = `
                <div class="media-picker-card__preview">${previewMarkup}</div>
                <div class="media-picker-card__body">
                    <div class="media-picker-card__title mb-1">${item.original_name}</div>
                    <div class="small text-muted mb-2">${item.mimetype}</div>
                    <button type="button" class="btn btn-sm btn-primary w-100">Use This File</button>
                </div>
            `;

            card.querySelector('button').addEventListener('click', () => {
                applySelectedMedia(item);
            });

            mediaGrid.appendChild(card);
        });
    };

    const loadMediaItems = async () => {
        setAlert('', 'success');

        try {
            const response = await fetch('/api/media-upload', {
                headers: {
                    Accept: 'application/json'
                }
            });
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || result.error || 'Unable to load media library');
            }

            mediaItems = result.data || [];
            renderMediaItems();
        } catch (error) {
            mediaItems = [];
            renderMediaItems();
            setAlert(error.message || 'Unable to load media library.', 'danger');
        }
    };

    const openMediaPicker = async (target) => {
        activeTarget = target;
        setAlert('', 'success');

        if (target.type === 'editor') {
            mediaSubtitle.textContent = 'Choose media to insert directly into the article body.';
            setActivePanel('library');
        } else {
            mediaSubtitle.textContent = 'Choose or upload a file to use as the featured image.';
            setActivePanel(target.startOnUpload ? 'upload' : 'library');
        }

        await loadMediaItems();
        mediaModal.show();
    };

    document.querySelectorAll('[data-open-media-picker]').forEach((button) => {
        button.addEventListener('click', async () => {
            const mode = button.dataset.openMediaPicker;

            if (mode === 'editor') {
                if (!tinyMceEnabled) {
                    return;
                }

                const form = button.closest('form');
                const textarea = form ? form.querySelector('textarea[data-tinymce]') : null;
                const editor = textarea ? window.tinymce.get(textarea.id) : null;

                if (!editor) {
                    return;
                }

                await openMediaPicker({
                    type: 'editor',
                    editor,
                    bookmark: editor.selection.getBookmark(2, true)
                });
                return;
            }

            const wrapper = button.closest('.col-md-6') || button.parentElement;
            const input = wrapper.querySelector('[data-featured-image-input]');

            if (!input) {
                return;
            }

            await openMediaPicker({
                type: 'featured',
                input,
                startOnUpload: mode === 'featured-upload'
            });
        });
    });

    mediaModalElement.querySelectorAll('[data-media-tab]').forEach((button) => {
        button.addEventListener('click', () => {
            setAlert('', 'success');
            setActivePanel(button.dataset.mediaTab);
        });
    });

    mediaModalElement.querySelector('[data-media-refresh]').addEventListener('click', loadMediaItems);
    mediaSearch.addEventListener('input', renderMediaItems);
    mediaFilter.addEventListener('change', renderMediaItems);

    uploadForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        setAlert('', 'success');

        const formData = new FormData(uploadForm);
        const originalButtonHtml = uploadButton.innerHTML;

        uploadButton.disabled = true;
        uploadButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';

        try {
            const response = await fetch('/api/media-upload', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || result.error || 'Upload failed');
            }

            uploadForm.reset();
            await loadMediaItems();
            setAlert('Upload complete. The new file is now available in the media library.', 'success');
            setActivePanel('library');

            if (result.data) {
                applySelectedMedia(result.data);
            }
        } catch (error) {
            setAlert(error.message || 'Unable to upload media right now.', 'danger');
        } finally {
            uploadButton.disabled = false;
            uploadButton.innerHTML = originalButtonHtml;
        }
    });

    initTinyMce(openMediaPicker);
});

function initTinyMce(openMediaPicker) {
    if (typeof window.tinymce === 'undefined') {
        return;
    }

    window.tinymce.init({
        selector: 'textarea[data-tinymce]',
        menubar: 'file edit view insert format table tools help',
        branding: false,
        height: 700,
        plugins: 'lists link image media table code preview fullscreen autoresize hr',
        toolbar: 'undo redo | blocks | bold italic underline | alignleft aligncenter alignright | bullist numlist blockquote | link table | image mediaLibrary hr | removeformat | code preview fullscreen',
        content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:16px; } img,video{max-width:100%;height:auto;}',
        setup: (editor) => {
            editor.ui.registry.addButton('mediaLibrary', {
                icon: 'gallery',
                tooltip: 'Insert media from library',
                onAction: async () => {
                    if (!openMediaPicker) {
                        return;
                    }

                    await openMediaPicker({
                        type: 'editor',
                        editor,
                        bookmark: editor.selection.getBookmark(2, true)
                    });
                }
            });
        }
    });
}
