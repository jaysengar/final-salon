    -- Seed Staff, Reviews, and Offers for Reborn Unisex Salon (Mhow)
    -- Run supabase/migrations/001_initial_schema.sql first, then supabase/seed_reborn_services.sql, then this file.

    insert into public.staff (name, role, specialty, experience_years, avatar_url, off_day, working_start, working_end, is_active) values
    ('Aarav Malhotra', 'Creative Hair Director', 'Precision Cuts, Majirel & INOA Hair Colour, Keratin & Nanoplastia', 9, '/images/gallery-hair.jpg', 'Tuesday', '10:00', '20:30', true),
    ('Meera Deshmukh', 'Lead Dermal & Skin Aesthetician', 'Korean Glass Skin, O3+ & Hydra Facials, Body Polishing & Waxing', 7, '/images/gallery-spa-suite.jpg', 'Monday', '10:00', '20:00', true),
    ('Kabir Sethi', 'Master Barber & Groom Specialist', 'Men’s Cuts, Beard Sculpting, Groom Packages & Tattoo Consultations', 6, '/images/gallery-barber-chair.jpg', 'Wednesday', '10:30', '21:00', true),
    ('Ananya Krishnan', 'Bridal, Nail & Mehndi Artist', 'HD Bridal Makeup, Gel & Acrylic Nail Extensions, Bridal Mehndi & Draping', 8, '/images/hero-bright.jpg', 'Thursday', '10:00', '20:30', true);

    insert into public.google_reviews (google_review_id, author_name, author_photo, rating, text, relative_time) values
    ('seed_rev_1', 'Shruti Tiwari', '', 5.0, 'Best salon in Mhow! Got the Korean Glass Skin Facial and L’Oréal Hair Spa done — super hygienic, transparent pricing, and zero rushing.', '4 days ago'),
    ('seed_rev_2', 'Siddharth Patidar', '', 5.0, 'Booked the Men’s Haircut & Beard Trimming online. Right on time, includes a relaxing wash, and very reasonable rates.', '1 week ago'),
    ('seed_rev_3', 'Pooja Rathore', '', 5.0, 'Booked our sister’s Signature Bridal Package & Mehndi here. HD makeup stayed flawless all night and the gel nail extensions looked gorgeous.', '2 weeks ago'),
    ('seed_rev_4', 'Karanvir Chauhan', '', 4.9, 'Took the Signature Groom Package before my wedding. Everything from O3+/Korean facial to classic pedicure was well coordinated.', '3 weeks ago')
    on conflict (google_review_id) do nothing;

    insert into public.offers (title, description, original_price, discount_price, valid_till, tag, is_active) values
    ('O3+ Facial & O3+ D-Tan Combo', 'Pair our signature O3+ Facial (₹3,000) with O3+ D-Tan (₹1,000) for instant brightening and even skin tone.', 4000, 3500, '2027-03-31', 'Save ₹500', true),
    ('Signature Groom Complete Package', 'Haircut, Beard Trimming, Shaving, Basic Hairstyling, 1x Korean Facial, Classic Mani-Pedi & Collagen Hair Spa.', 12500, 11000, '2027-06-30', 'Most Popular', true),
    ('Signature Bridal Complete Package', 'HD Bridal Makeup, Bridal Hairstyling, Saree Draping, Korean Premium Facial, Classic Mani-Pedi, Collagen Spa, Waxing, Global Colour, Nanoplastia & Nail Extensions.', 46000, 40000, '2027-06-30', 'Bridal Exclusive', true);
