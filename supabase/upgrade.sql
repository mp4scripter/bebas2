-- Untuk project yang sudah berjalan: jalankan sekali agar lagu bisa diunggah.
update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'audio/mpeg', 'audio/mp4']
where id = 'gift-assets';
