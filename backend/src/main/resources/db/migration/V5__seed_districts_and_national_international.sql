-- V5: Seed All Districts for Andhra Pradesh, Telangana, plus National and International
-- Covers all 26 districts of AP, 33 districts of Telangana, National (other states), and International (world)

-- 1. Update existing localities (IDs 1-4 from V2) so existing references and foreign keys remain valid
UPDATE localities SET 
    name = 'Visakhapatnam',
    name_te = 'విశాఖపట్నం',
    district = 'Visakhapatnam',
    state = 'Andhra Pradesh',
    slug = 'visakhapatnam'
WHERE id = 1;

UPDATE localities SET 
    name = 'NTR (Vijayawada)',
    name_te = 'ఎన్టీఆర్ (విజయవాడ)',
    district = 'NTR',
    state = 'Andhra Pradesh',
    slug = 'ntr-vijayawada'
WHERE id = 2;

UPDATE localities SET 
    name = 'Hyderabad',
    name_te = 'హైదరాబాద్',
    district = 'Hyderabad',
    state = 'Telangana',
    slug = 'hyderabad'
WHERE id = 3;

UPDATE localities SET 
    name = 'National',
    name_te = 'జాతీయం (ఇతర రాష్ట్రాలు)',
    district = 'National',
    state = 'National',
    slug = 'national'
WHERE id = 4;

-- 2. Insert remaining 24 districts of Andhra Pradesh
INSERT INTO localities (name, name_te, district, state, slug, active)
VALUES
    ('Alluri Sitharama Raju', 'అల్లూరి సీతారామరాజు', 'Alluri Sitharama Raju', 'Andhra Pradesh', 'alluri-sitharama-raju', TRUE),
    ('Anakapalli', 'అనకాపల్లి', 'Anakapalli', 'Andhra Pradesh', 'anakapalli', TRUE),
    ('Ananthapuramu', 'అనంతపురం', 'Ananthapuramu', 'Andhra Pradesh', 'ananthapuramu', TRUE),
    ('Annamayya', 'అన్నమయ్య', 'Annamayya', 'Andhra Pradesh', 'annamayya', TRUE),
    ('Bapatla', 'బాపట్ల', 'Bapatla', 'Andhra Pradesh', 'bapatla', TRUE),
    ('Chittoor', 'చిత్తూరు', 'Chittoor', 'Andhra Pradesh', 'chittoor', TRUE),
    ('Dr. B.R. Ambedkar Konaseema', 'డాక్టర్ బి.ఆర్. అంబేద్కర్ కోనసీమ', 'Dr. B.R. Ambedkar Konaseema', 'Andhra Pradesh', 'dr-br-ambedkar-konaseema', TRUE),
    ('East Godavari', 'తూర్పు గోదావరి (రాజమండ్రి)', 'East Godavari', 'Andhra Pradesh', 'east-godavari', TRUE),
    ('Eluru', 'ఏలూరు', 'Eluru', 'Andhra Pradesh', 'eluru', TRUE),
    ('Guntur', 'గుంటూరు', 'Guntur', 'Andhra Pradesh', 'guntur', TRUE),
    ('Kakinada', 'కాకినాడ', 'Kakinada', 'Andhra Pradesh', 'kakinada', TRUE),
    ('Krishna', 'కృష్ణా (మచిలీపట్నం)', 'Krishna', 'Andhra Pradesh', 'krishna', TRUE),
    ('Kurnool', 'కర్నూలు', 'Kurnool', 'Andhra Pradesh', 'kurnool', TRUE),
    ('Nandyal', 'నంద్యాల', 'Nandyal', 'Andhra Pradesh', 'nandyal', TRUE),
    ('Palnadu', 'పల్నాడు (నరసరావుపేట)', 'Palnadu', 'Andhra Pradesh', 'palnadu', TRUE),
    ('Parvathipuram Manyam', 'పార్వతీపురం మన్యం', 'Parvathipuram Manyam', 'Andhra Pradesh', 'parvathipuram-manyam', TRUE),
    ('Prakasam', 'ప్రకాశం (ఒంగోలు)', 'Prakasam', 'Andhra Pradesh', 'prakasam', TRUE),
    ('Sri Potti Sriramulu Nellore', 'శ్రీ పొట్టి శ్రీరాములు నెల్లూరు', 'Sri Potti Sriramulu Nellore', 'Andhra Pradesh', 'sri-potti-sriramulu-nellore', TRUE),
    ('Sri Sathya Sai', 'శ్రీ సత్యసాయి (పుట్టపర్తి)', 'Sri Sathya Sai', 'Andhra Pradesh', 'sri-sathya-sai', TRUE),
    ('Srikakulam', 'శ్రీకాకుళం', 'Srikakulam', 'Andhra Pradesh', 'srikakulam', TRUE),
    ('Tirupati', 'తిరుపతి', 'Tirupati', 'Andhra Pradesh', 'tirupati', TRUE),
    ('Vizianagaram', 'విజయనగరం', 'Vizianagaram', 'Andhra Pradesh', 'vizianagaram', TRUE),
    ('West Godavari', 'పశ్చిమ గోదావరి (భీమవరం)', 'West Godavari', 'Andhra Pradesh', 'west-godavari', TRUE),
    ('YSR Kadapa', 'వైఎస్సార్ కడప', 'YSR Kadapa', 'Andhra Pradesh', 'ysr-kadapa', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 3. Insert remaining 32 districts of Telangana
INSERT INTO localities (name, name_te, district, state, slug, active)
VALUES
    ('Adilabad', 'ఆదిలాబాద్', 'Adilabad', 'Telangana', 'tg-adilabad', TRUE),
    ('Bhadradri Kothagudem', 'భద్రాద్రి కొత్తగూడెం', 'Bhadradri Kothagudem', 'Telangana', 'tg-bhadradri-kothagudem', TRUE),
    ('Hanumakonda', 'హనుమకొండ', 'Hanumakonda', 'Telangana', 'tg-hanumakonda', TRUE),
    ('Jagtial', 'జగిత్యాల', 'Jagtial', 'Telangana', 'tg-jagtial', TRUE),
    ('Jangaon', 'జనగాం', 'Jangaon', 'Telangana', 'tg-jangaon', TRUE),
    ('Jayashankar Bhupalpally', 'జయశంకర్ భూపాలపల్లి', 'Jayashankar Bhupalpally', 'Telangana', 'tg-jayashankar-bhupalpally', TRUE),
    ('Jogulamba Gadwal', 'జోగులాంబ గద్వాల', 'Jogulamba Gadwal', 'Telangana', 'tg-jogulamba-gadwal', TRUE),
    ('Kamareddy', 'కామారెడ్డి', 'Kamareddy', 'Telangana', 'tg-kamareddy', TRUE),
    ('Karimnagar', 'కరీంనగర్', 'Karimnagar', 'Telangana', 'tg-karimnagar', TRUE),
    ('Khammam', 'ఖమ్మం', 'Khammam', 'Telangana', 'tg-khammam', TRUE),
    ('Kumuram Bheem Asifabad', 'కుమురం భీం ఆసిఫాబాద్', 'Kumuram Bheem Asifabad', 'Telangana', 'tg-kumuram-bheem-asifabad', TRUE),
    ('Mahabubabad', 'మహబూబాబాద్', 'Mahabubabad', 'Telangana', 'tg-mahabubabad', TRUE),
    ('Mahabubnagar', 'మహబూబ్ నగర్', 'Mahabubnagar', 'Telangana', 'tg-mahabubnagar', TRUE),
    ('Mancherial', 'మంచిర్యాల', 'Mancherial', 'Telangana', 'tg-mancherial', TRUE),
    ('Medak', 'మెదక్', 'Medak', 'Telangana', 'tg-medak', TRUE),
    ('Medchal-Malkajgiri', 'మేడ్చల్-మల్కాజిగిరి', 'Medchal-Malkajgiri', 'Telangana', 'tg-medchal-malkajgiri', TRUE),
    ('Mulugu', 'ములుగు', 'Mulugu', 'Telangana', 'tg-mulugu', TRUE),
    ('Nagarkurnool', 'నాగర్‌కర్నూల్', 'Nagarkurnool', 'Telangana', 'tg-nagarkurnool', TRUE),
    ('Nalgonda', 'నల్గొండ', 'Nalgonda', 'Telangana', 'tg-nalgonda', TRUE),
    ('Narayanpet', 'నారాయణపేట', 'Narayanpet', 'Telangana', 'tg-narayanpet', TRUE),
    ('Nirmal', 'నిర్మల్', 'Nirmal', 'Telangana', 'tg-nirmal', TRUE),
    ('Nizamabad', 'నిజామాబాద్', 'Nizamabad', 'Telangana', 'tg-nizamabad', TRUE),
    ('Peddapalli', 'పెద్దపల్లి', 'Peddapalli', 'Telangana', 'tg-peddapalli', TRUE),
    ('Rajanna Sircilla', 'రాజన్న సిరిసిల్ల', 'Rajanna Sircilla', 'Telangana', 'tg-rajanna-sircilla', TRUE),
    ('Ranga Reddy', 'రంగారెడ్డి', 'Ranga Reddy', 'Telangana', 'tg-ranga-reddy', TRUE),
    ('Sangareddy', 'సంగారెడ్డి', 'Sangareddy', 'Telangana', 'tg-sangareddy', TRUE),
    ('Siddipet', 'సిద్దిపేట', 'Siddipet', 'Telangana', 'tg-siddipet', TRUE),
    ('Suryapet', 'సూర్యాపేట', 'Suryapet', 'Telangana', 'tg-suryapet', TRUE),
    ('Vikarabad', 'వికారాబాద్', 'Vikarabad', 'Telangana', 'tg-vikarabad', TRUE),
    ('Wanaparthy', 'వనపర్తి', 'Wanaparthy', 'Telangana', 'tg-wanaparthy', TRUE),
    ('Warangal', 'వరంగల్', 'Warangal', 'Telangana', 'tg-warangal', TRUE),
    ('Yadadri Bhuvanagiri', 'యాదాద్రి భువనగిరి', 'Yadadri Bhuvanagiri', 'Telangana', 'tg-yadadri-bhuvanagiri', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 4. Insert International (news from other countries)
INSERT INTO localities (name, name_te, district, state, slug, active)
VALUES
    ('International', 'అంతర్జాతీయ వార్తలు (ప్రపంచం)', 'International', 'International', 'international', TRUE)
ON CONFLICT (slug) DO NOTHING;
