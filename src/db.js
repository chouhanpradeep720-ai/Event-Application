const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false
});

const eventCatalog = [
  ["Jaipur Indie Nights", "Music", "An energetic evening of indie bands, fresh sounds and local talent.", "Rambagh Open Air Theatre", 799, "photo-1506157786151-b8491531f063"],
  ["Sufi Under The Stars", "Music", "A soulful live Sufi music experience under the open sky.", "Nahargarh Rooftop Arena", 999, "photo-1516280440614-37939bbacd81"],
  ["Acoustic Sunday", "Music", "An intimate acoustic session with emerging singer-songwriters.", "The Social Hub, Jaipur", 399, "photo-1510915361894-db8b60106cb1"],
  ["The Retro Rewind", "Music", "A nostalgic night celebrating timeless hits and dance-floor classics.", "Birla Auditorium", 699, "photo-1470229722913-7c0e2dbbafd3"],
  ["Jazz & Chai", "Music", "Smooth jazz, warm conversations and a relaxed evening.", "Anokhi Garden Cafe", 499, "photo-1415201364774-f6f0bb35f28f"],
  ["EDM Color Festival", "Music", "Big beats, immersive lights and a high-energy festival atmosphere.", "Jaipur Exhibition Ground", 1299, "photo-1470229722913-7c0e2dbbafd3"],
  ["Folk Fusion Live", "Music", "Rajasthani folk meets contemporary music in a vibrant live show.", "Jawahar Kala Kendra", 599, "photo-1501386761578-eac5c94b800a"],
  ["Battle of the Bands", "Music", "Local bands compete live in a celebration of original music.", "JECC, Sitapura", 349, "photo-1459749411175-04bf5292ceea"],
  ["Sunset Music Picnic", "Music", "An easygoing outdoor music picnic with food and live performers.", "Central Park, Jaipur", 299, "photo-1470252649378-9c29740c9fa8"],
  ["Bollywood Dance Night", "Music", "Dance to chart-toppers and Bollywood favourites all evening.", "Triton Mall Arena", 499, "photo- dance"],
  ["Design Forward Summit", "Design", "A full day of product thinking, creative strategy and practical workshops.", "Jaipur Convention Centre", 1499, "photo-1497366754035-f200968a6e72"],
  ["UI/UX Design Lab", "Design", "Hands-on interface design exercises, critique and prototyping.", "Startup Oasis, Jaipur", 699, "photo-1558655146-d09347e92766"],
  ["Creative Thinking Workshop", "Design", "Learn methods to turn rough ideas into clear creative concepts.", "Jawahar Kala Kendra", 499, "photo-1516321318423-f06f85e504b3"],
  ["Typography & Branding", "Design", "Explore visual identity, typography systems and brand storytelling.", "The Palette Studio", 599, "photo-1507238691740-187a5b1d37b8"],
  ["Design Portfolio Review", "Design", "Get constructive feedback on your portfolio from working designers.", "Apex Co-Working", 199, "photo-1521737711867-e3b97375f902"],
  ["Motion Design Meetup", "Design", "Discover motion principles and creative animation workflows.", "Jaipur Design Centre", 399, "photo-1550745165-9bc0b252726f"],
  ["Illustration Jam", "Design", "A friendly creative jam for illustrators and visual storytellers.", "Cafe Quaint, Jaipur", 249, "photo-1513364776144-60967b0f800f"],
  ["Photography Walk", "Design", "Capture the colours, architecture and everyday stories of Jaipur.", "Hawa Mahal Meeting Point", 149, "photo-1452587925148-ce544e77e70d"],
  ["Creative Coding Night", "Design", "Experiment with code as a medium for generative visual art.", "MNIT Innovation Hub", 349, "photo-1518770660439-4636190af475"],
  ["Interior Styling Masterclass", "Design", "Learn practical principles for styling beautiful everyday spaces.", "The Decor Studio", 799, "photo-1600210492486-724fe5c67fb0"],
  ["Startup Connect Jaipur", "Business", "Meet founders, builders and curious minds to exchange ideas.", "The Social Hub, Jaipur", 299, "photo-1511795409834-ef04bbd61622"],
  ["Founder Stories Live", "Business", "Hear honest startup journeys, lessons and practical advice.", "Startup Oasis, Jaipur", 499, "photo-1528605248644-14dd04022da1"],
  ["Small Business Growth Day", "Business", "Actionable sessions on customers, operations and sustainable growth.", "Hotel Clarks Amer", 999, "photo-1556761175-b413da4baf72"],
  ["Women in Business Forum", "Business", "Connect with women entrepreneurs and business leaders.", "Rajasthan International Centre", 399, "photo-1573496359142-b8d87734a5a2"],
  ["Digital Marketing Meetup", "Business", "Discuss content, performance marketing and brand growth.", "Jaipur Marriott", 349, "photo- digital"],
  ["Investor Networking Evening", "Business", "A curated networking evening for founders and investors.", "Fairmont Jaipur", 1499, "photo-1517248135467-4c7edcad34c4"],
  ["Freelancer Connect", "Business", "Meet independent professionals and exchange work opportunities.", "Apex Co-Working", 199, "photo-1521737711867-e3b97375f902"],
  ["E-commerce Masterclass", "Business", "Build a stronger online store with practical growth strategies.", "JECC, Sitapura", 699, "photo-1556742049-0cfed4f6a45d"],
  ["Career & Leadership Meet", "Business", "Ideas and tools for growing into your next leadership role.", "Birla Auditorium", 499, "photo-1521737711867-e3b97375f902"],
  ["Business Pitch Arena", "Business", "Watch emerging founders pitch ideas and get expert feedback.", "Startup Oasis, Jaipur", 599, "photo-1552664730-d307ca884978"],
  ["Jaipur Food Carnival", "Food", "Explore local flavours, street food favourites and chef specials.", "Jawahar Circle Garden", 199, "photo-1555939594-58d7cb561ad1"],
  ["Rajasthani Thali Festival", "Food", "Celebrate regional recipes and traditional Rajasthani hospitality.", "Chokhi Dhani", 499, "photo- cuisine"],
  ["Coffee & Dessert Trail", "Food", "A guided tasting trail through Jaipur's independent cafes.", "C-Scheme, Jaipur", 299, "photo-1501339847302-ac426a4a7cbb"],
  ["Pizza Making Workshop", "Food", "Make your own pizza and learn techniques from a local chef.", "The Cooking Studio", 699, "photo-1579751626657-72bc17010498"],
  ["Street Food Walk", "Food", "Taste iconic Jaipur street food with a local food guide.", "MI Road, Jaipur", 249, "photo-1504674900247-0877df9cc836"],
  ["Chocolate Art Class", "Food", "Learn the basics of chocolate making and decorate your own treats.", "Bakehouse Studio", 599, "photo-1481391319762-47dff72954d9"],
  ["Healthy Brunch Social", "Food", "A relaxed brunch with wholesome dishes and community conversation.", "Anokhi Cafe", 399, "photo-1525351484163-7529414344d8"],
  ["Farm to Table Evening", "Food", "A seasonal dinner celebrating fresh ingredients and local producers.", "The Farm Jaipur", 1199, "photo-1414235077428-338989a2e8c0"],
  ["Mocktail Mixology Class", "Food", "Shake, stir and garnish creative non-alcoholic drinks.", "Mixology Studio", 499, "photo-1513558161293-cdee1edc2cd1"],
  ["Baking Basics Workshop", "Food", "Learn simple baking techniques and take home your creations.", "Bakehouse Studio", 549, "photo- baking"],
  ["Jaipur Heritage Walk", "Culture", "Discover the stories, architecture and hidden lanes of the Pink City.", "Hawa Mahal, Jaipur", 199, "photo-1524492412937-b28074a5d7da"],
  ["Block Printing Experience", "Culture", "Try traditional hand block printing with local artisans.", "Bagru Craft Village", 399, "photo-1582735689369-4fe89db7114c"],
  ["Folk Dance Evening", "Culture", "Enjoy colourful folk performances and Rajasthan's rich traditions.", "Jawahar Kala Kendra", 299, "photo- dance"],
  ["Handicraft & Artisan Fair", "Culture", "Meet makers and explore handmade crafts from across Rajasthan.", "Shilpgram, Jaipur", 99, "photo-1452860606245-08befc0ff44b"],
  ["Classic Film Night", "Culture", "A community screening celebrating iconic cinema and conversation.", "Ravindra Manch", 149, "photo-1489599849927-2ee91cede3ba"],
  ["Poetry & Stories Open Mic", "Culture", "Share poems, stories and spoken-word performances in a warm space.", "Cafe Quaint, Jaipur", 99, "photo-1455390582262-044cjade277a"],
  ["Art Gallery After Hours", "Culture", "An evening tour through contemporary art and artist conversations.", "Jawahar Kala Kendra", 249, "photo-1577083552431-6e5fd01aa342"],
  ["Pottery for Beginners", "Culture", "Get hands-on with clay and create a small piece of your own.", "Clay Craft Studio", 499, "photo-1565193566173-7a0ee3dbe261"],
  ["Tech & AI Meetup", "Technology", "Explore practical AI, cloud and software trends with the tech community.", "MNIT Innovation Hub", 199, "photo-1518770660439-4636190af475"],
  ["Cloud Computing Bootcamp", "Technology", "A beginner-friendly day of cloud fundamentals and hands-on demos.", "Techno Hub, Jaipur", 599, "photo-1451187580459-43490279c0fa"],
  ["Build with AI Workshop", "Technology", "Prototype useful AI-powered ideas in a collaborative workshop.", "Startup Oasis, Jaipur", 499, "photo-1677442136019-21780ecad995"],
  ["Cyber Safety Awareness", "Technology", "Learn practical ways to protect accounts, devices and data.", "Rajasthan International Centre", 0, "photo-1550751827-4bd374c3f58b"],
  ["Open Source Community Day", "Technology", "Meet contributors and discover how to participate in open source.", "Apex Co-Working", 99, "photo-1556075798-4825dfaaf498"],
  ["Developer Networking Night", "Technology", "Connect with developers and exchange projects and ideas.", "The Social Hub, Jaipur", 149, "photo-1519389950473-47ba0277781c"],
  ["Robotics Discovery Day", "Technology", "See creative robotics projects and try beginner-friendly activities.", "JECC, Sitapura", 249, "photo- n"],
  ["Startup Tech Showcase", "Technology", "Explore demos from early-stage technology teams.", "Startup Oasis, Jaipur", 199, "photo-1550745165-9bc0b252726f"],
  ["Morning Yoga in the Park", "Wellness", "Start your day with guided yoga and mindful breathing outdoors.", "Central Park, Jaipur", 99, "photo- yoga"],
  ["Mindfulness & Meditation", "Wellness", "A calm guided session to practise mindfulness and relaxation.", "Rajasthan International Centre", 199, "photo-1506126613408-eca07ce68773"],
  ["5K Community Run", "Wellness", "A friendly run for all levels with a community warm-up.", "Jawahar Circle", 149, "photo-1552674605-db6ffd4facb5"],
  ["Sound Healing Session", "Wellness", "Unwind with a guided sound bath and peaceful atmosphere.", "The Wellness Room", 399, "photo- relaxation"],
  ["Dance Fitness Party", "Wellness", "A fun high-energy workout with easy-to-follow dance routines.", "Sawai Mansingh Stadium", 249, "photo-1518611012118-696072aa579a"],
  ["Cycling Around the City", "Wellness", "A guided group ride exploring scenic routes around Jaipur.", "Albert Hall Meeting Point", 99, "photo- bike"],
  ["Healthy Living Meetup", "Wellness", "Practical conversations on movement, routines and everyday wellbeing.", "The Social Hub, Jaipur", 149, "photo-1544367567-0f2fcb009e0b"],
  ["Sunrise Trek & Breakfast", "Wellness", "An easy morning hike followed by breakfast with the group.", "Nahargarh Fort", 349, "photo- hiking"]
];

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title VARCHAR(120) NOT NULL,
      category VARCHAR(60) NOT NULL,
      description TEXT NOT NULL,
      location VARCHAR(120) NOT NULL,
      event_date TIMESTAMPTZ NOT NULL,
      price NUMERIC(10, 2) NOT NULL DEFAULT 0,
      total_seats INTEGER NOT NULL CHECK (total_seats > 0),
      available_seats INTEGER NOT NULL CHECK (available_seats >= 0),
      image_url TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      attendee_name VARCHAR(100) NOT NULL,
      attendee_email VARCHAR(160) NOT NULL,
      seats INTEGER NOT NULL CHECK (seats > 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Seed missing catalogue entries on every startup; existing events/bookings are preserved.
  const baseDate = new Date("2027-01-10T10:00:00+05:30");
  for (let i = 0; i < eventCatalog.length; i++) {
    const [title, category, description, location, price, imageId] = eventCatalog[i];
    const exists = await pool.query("SELECT 1 FROM events WHERE title = $1 LIMIT 1", [title]);
    if (exists.rowCount) continue;
    const date = new Date(baseDate.getTime() + (i * 3 + 5) * 86400000);
    const totalSeats = 60 + ((i * 17) % 141);
    const image = imageId.startsWith("photo-") && !imageId.includes(" ")
      ? `https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=1000&q=80`
      : `https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80`;
    await pool.query(
      `INSERT INTO events
       (title, category, description, location, event_date, price, total_seats, available_seats, image_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$7,$8)`,
      [title, category, description, location, date.toISOString(), price, totalSeats, image]
    );
  }
}

module.exports = { pool, initializeDatabase };
