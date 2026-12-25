const Listing = require('../models/Listing');
const Review = require('../models/Review');
const {
  hasGeminiKey,
  generateJsonWithGemini,
  classifyGeminiError,
} = require('../services/geminiService');

const ALLOWED_AMENITIES = ['Wi-Fi', 'AC', 'Laundry', 'Food Included', 'Power Backup'];
const ALLOWED_GENDERS = ['Boys', 'Girls', 'Co-ed'];
const ALLOWED_ROOMS = ['Single', 'Double', 'Triple'];
const ALLOWED_MEALS = ['Veg', 'Non-Veg', 'Jain'];
const ALLOWED_PLANS = ['Monthly', 'Weekly', 'Trial'];
const ALLOWED_DELIVERY = ['Delivery', 'Dine-in', 'Both'];

// Deterministic natural-language parser fallback when GEMINI_API_KEY is missing or rate-limited
const fallbackParseSearch = (query) => {
  const q = query.toLowerCase();
  const isTiffin = /\b(tiffin|dabba|mess|meal|meals|lunch|dinner|thali|jain|veg|non-veg)\b/i.test(
    query
  );
  const isPg = /\b(pg|hostel|room|coliving|stay|bed|sharing|single|double|triple|boys|girls|co-ed)\b/i.test(
    query
  );

  const type = isTiffin && !isPg ? 'tiffin' : 'pg';

  let city = '';
  if (/\b(bengaluru|bangalore|blr)\b/i.test(q)) city = 'Bengaluru';
  else if (/\bpune\b/i.test(q)) city = 'Pune';
  else if (/\bdelhi\b/i.test(q)) city = 'Delhi';
  else if (/\bhyderabad\b/i.test(q)) city = 'Hyderabad';

  let maxBudget = '';
  const budgetMatch =
    q.match(/(?:under|below|less than|within|max|budget|upto|up to)\s*₹?\s*(\d{3,6})/i) ||
    q.match(/₹\s*(\d{3,6})/);
  if (budgetMatch) {
    maxBudget = Number(budgetMatch[1]);
  }

  let gender = '';
  if (/\bgirls?\b|\bwomen\b|\bfemale\b/i.test(q)) gender = 'Girls';
  else if (/\bboys?\b|\bmen\b|\bmale\b/i.test(q)) gender = 'Boys';
  else if (/\bco-?ed\b|\bcoliving\b/i.test(q)) gender = 'Co-ed';

  let roomType = '';
  if (/\bsingle\b/i.test(q)) roomType = 'Single';
  else if (/\bdouble\b/i.test(q)) roomType = 'Double';
  else if (/\btriple\b/i.test(q)) roomType = 'Triple';

  const amenities = [];
  if (/\bwi-?fi\b|\binternet\b/i.test(q)) amenities.push('Wi-Fi');
  if (/\bac\b|\bair condition/i.test(q)) amenities.push('AC');
  if (/\blaundry\b|\bwashing\b/i.test(q)) amenities.push('Laundry');
  if (/\bfood\b|\bmeals?\b/i.test(q) && type === 'pg') amenities.push('Food Included');
  if (/\bpower\b|\bbackup\b/i.test(q)) amenities.push('Power Backup');

  let mealType = '';
  if (/\bjain\b/i.test(q)) mealType = 'Jain';
  else if (/\bnon-?veg\b|\bchicken\b|\begg\b/i.test(q)) mealType = 'Non-Veg';
  else if (/\bveg\b|\bvegetarian\b/i.test(q)) mealType = 'Veg';

  let plan = '';
  if (/\bmonthly\b/i.test(q)) plan = 'Monthly';
  else if (/\bweekly\b/i.test(q)) plan = 'Weekly';
  else if (/\btrial\b/i.test(q)) plan = 'Trial';

  let deliveryMode = '';
  if (/\bdelivery\b|\bdeliver/i.test(q)) deliveryMode = 'Delivery';
  else if (/\bdine-?in\b|\bmess\b/i.test(q)) deliveryMode = 'Dine-in';

  // Extract landmark / locality keywords
  const landmarkPatterns = [
    'koramangala',
    'hsr layout',
    'hsr',
    'hinjewadi',
    'kothrud',
    'mukherjee nagar',
    'gtb nagar',
    'madhapur',
    'mit-wpu',
    'mit',
    'christ university',
    'christ',
    'nift',
    'infosys',
    'north campus',
    'hitec city',
    'mindspace',
  ];
  const foundLandmark = landmarkPatterns.find((p) => q.includes(p));
  let search = '';
  if (foundLandmark) {
    search = foundLandmark === 'hsr' ? 'HSR Layout' : foundLandmark;
  } else {
    const nearMatch = query.match(/(?:near|at|in)\s+([A-Za-z0-9\- ]{3,25})/i);
    if (nearMatch && !city) {
      search = nearMatch[1].replace(/\b(under|below|with|for)\b.*$/i, '').trim();
    }
  }

  return {
    type,
    city,
    search,
    maxBudget,
    minBudget: '',
    gender: type === 'pg' ? gender : '',
    roomType: type === 'pg' ? roomType : '',
    amenities: type === 'pg' ? amenities : [],
    mealType: type === 'tiffin' ? mealType : '',
    plan: type === 'tiffin' ? plan : '',
    deliveryMode: type === 'tiffin' ? deliveryMode : '',
  };
};

const normalizeFilters = (raw = {}) => {
  const type = raw.type === 'tiffin' ? 'tiffin' : 'pg';
  return {
    type,
    city: typeof raw.city === 'string' ? raw.city.trim() : '',
    search: typeof raw.search === 'string' ? raw.search.trim() : '',
    maxBudget:
      raw.maxBudget && !Number.isNaN(Number(raw.maxBudget)) ? Number(raw.maxBudget) : '',
    minBudget:
      raw.minBudget && !Number.isNaN(Number(raw.minBudget)) ? Number(raw.minBudget) : '',
    gender: type === 'pg' && ALLOWED_GENDERS.includes(raw.gender) ? raw.gender : '',
    roomType: type === 'pg' && ALLOWED_ROOMS.includes(raw.roomType) ? raw.roomType : '',
    amenities:
      type === 'pg' && Array.isArray(raw.amenities)
        ? raw.amenities.filter((a) => ALLOWED_AMENITIES.includes(a))
        : [],
    mealType: type === 'tiffin' && ALLOWED_MEALS.includes(raw.mealType) ? raw.mealType : '',
    plan: type === 'tiffin' && ALLOWED_PLANS.includes(raw.plan) ? raw.plan : '',
    deliveryMode:
      type === 'tiffin' && ALLOWED_DELIVERY.includes(raw.deliveryMode)
        ? raw.deliveryMode
        : '',
  };
};

// POST /api/ai/smart-search
const smartSearch = async (req, res, next) => {
  try {
    const { query } = req.body;
    if (typeof query !== 'string' || query.trim().length < 3) {
      return res.status(400).json({ message: 'Please enter a search query (at least 3 characters)' });
    }

    let filters;
    let source = 'gemini';
    let notice = '';

    try {
      const prompt = `You are a search query parser for StayBite, an Indian PG/Hostel and Tiffin Finder platform.
Parse the user's natural-language query into JSON matching these exact fields and allowed values:
{
  "type": "pg" or "tiffin",
  "city": string (e.g. "Bengaluru", "Pune", "Delhi", "Hyderabad", or "" if not mentioned),
  "search": string (ONLY locality, area, college, or office name like "MIT-WPU", "Koramangala", "HSR Layout", "Hinjewadi", "Christ University", or "" if none; do NOT include price/gender/amenities words),
  "maxBudget": number or null,
  "minBudget": number or null,
  "gender": "Boys" | "Girls" | "Co-ed" | "",
  "roomType": "Single" | "Double" | "Triple" | "",
  "amenities": array containing only values from ["Wi-Fi", "AC", "Laundry", "Food Included", "Power Backup"],
  "mealType": "Veg" | "Non-Veg" | "Jain" | "",
  "plan": "Monthly" | "Weekly" | "Trial" | "",
  "deliveryMode": "Delivery" | "Dine-in" | "Both" | ""
}

User query: "${query.trim()}"`;

      const aiParsed = await generateJsonWithGemini(prompt);
      filters = normalizeFilters(aiParsed);
    } catch (err) {
      source = 'fallback';
      if (err.code === 'MISSING_KEY') {
        notice =
          'GEMINI_API_KEY is not configured in server/.env. Parsed your query using StayBite smart keyword matching.';
      } else {
        notice = classifyGeminiError(err).notice;
      }
      filters = normalizeFilters(fallbackParseSearch(query));
    }

    return res.json({
      query: query.trim(),
      filters,
      source,
      notice,
    });
  } catch (error) {
    next(error);
  }
};

// Build fallback review summary directly from verified reviews
const buildFallbackReviewSummary = (listing, verifiedReviews) => {
  const breakdown = listing.ratingBreakdown || {};
  const entries = [
    { key: 'cleanliness', label: 'Cleanliness & hygiene', score: breakdown.cleanliness || 0 },
    { key: 'foodQuality', label: 'Food quality & taste', score: breakdown.foodQuality || 0 },
    { key: 'safety', label: 'Safety & security', score: breakdown.safety || 0 },
    { key: 'ownerBehavior', label: 'Responsive owner behavior', score: breakdown.ownerBehavior || 0 },
    { key: 'valueForMoney', label: 'Value for money', score: breakdown.valueForMoney || 0 },
  ].sort((a, b) => b.score - a.score);

  const pros = entries
    .slice(0, 3)
    .filter((e) => e.score >= 3.5)
    .map((e) => `${e.label} rated ${e.score.toFixed(1)}/5 by verified reviewers`);

  if (pros.length === 0) {
    pros.push(
      `Verified rating of ${(listing.averageRating || 4).toFixed(1)}/5 across ${
        verifiedReviews.length
      } verified ${verifiedReviews.length === 1 ? 'review' : 'reviews'}`
    );
  }

  const lowest = entries[entries.length - 1];
  const cons =
    lowest && lowest.score < 4.5
      ? [`${lowest.label} scored comparatively lower (${lowest.score.toFixed(1)}/5)`]
      : ['Limited verified review sample size so far'];

  const bestFor =
    listing.listingType === 'tiffin'
      ? `Great for ${
          listing.tiffinDetails?.mealTypes?.join('/') || 'homestyle'
        } meal seekers near ${listing.area}, ${listing.city}`
      : `Ideal for ${
          listing.pgDetails?.gender ? `${listing.pgDetails.gender} ` : ''
        }students & professionals near ${listing.nearbyLandmarks?.[0] || listing.area}`;

  return {
    pros,
    cons,
    bestFor,
    reviewCount: verifiedReviews.length,
    source: 'fallback',
    generatedAt: new Date(),
  };
};

// GET /api/ai/review-summary/:listingId
const getReviewSummary = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    const verifiedReviews = await Review.find({
      listing: listingId,
      verificationStatus: 'verified',
    })
      .select('title comment ratings overallRating')
      .sort({ helpfulCount: -1, createdAt: -1 });

    if (verifiedReviews.length === 0) {
      return res.json({
        hasVerifiedReviews: false,
        cached: false,
        message:
          'No verified reviews yet for this listing. Once a verified resident or subscriber submits a review, an AI summary will appear here.',
      });
    }

    const canUseCache =
      listing.aiSummary &&
      listing.aiSummary.generatedAt &&
      listing.aiSummary.reviewCount === verifiedReviews.length &&
      (listing.aiSummary.source === 'gemini' || !hasGeminiKey());

    if (canUseCache) {
      return res.json({
        hasVerifiedReviews: true,
        cached: true,
        summary: listing.aiSummary,
        notice:
          listing.aiSummary.source === 'fallback' && !hasGeminiKey()
            ? 'GEMINI_API_KEY not configured — showing stats-based summary.'
            : '',
      });
    }

    let summary;
    let notice = '';

    try {
      const reviewPayload = verifiedReviews.map((r, i) => ({
        review: i + 1,
        overall: r.overallRating,
        ratings: r.ratings,
        headline: r.title,
        comment: r.comment,
      }));

      const prompt = `Summarize the following VERIFIED reviews for "${listing.title}" (${
        listing.listingType === 'pg' ? 'PG / Hostel' : 'Tiffin Service'
      } in ${listing.area}, ${listing.city}, ₹${listing.price}/mo).
Return ONLY valid JSON:
{
  "pros": ["2 to 3 concise bullet points grounded strictly in the reviews"],
  "cons": ["1 to 2 concise caveats or drawbacks grounded in the reviews; if none mentioned, note any minor trade-off"],
  "bestFor": "One crisp sentence describing who this place is best for"
}

Verified reviews:
${JSON.stringify(reviewPayload)}`;

      const aiRes = await generateJsonWithGemini(prompt);
      summary = {
        pros: Array.isArray(aiRes.pros) ? aiRes.pros.slice(0, 3) : [],
        cons: Array.isArray(aiRes.cons) ? aiRes.cons.slice(0, 2) : [],
        bestFor: typeof aiRes.bestFor === 'string' ? aiRes.bestFor : '',
        reviewCount: verifiedReviews.length,
        source: 'gemini',
        generatedAt: new Date(),
      };
    } catch (err) {
      if (err.code === 'MISSING_KEY') {
        notice = 'GEMINI_API_KEY not configured — showing verified-ratings summary.';
      } else {
        notice = classifyGeminiError(err).notice;
      }
      summary = buildFallbackReviewSummary(listing, verifiedReviews);
    }

    await Listing.findByIdAndUpdate(listingId, { aiSummary: summary });

    return res.json({
      hasVerifiedReviews: true,
      cached: false,
      summary,
      notice,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/ai/chat
const chatAssistant = async (req, res, next) => {
  try {
    const { message, history } = req.body;
    if (typeof message !== 'string' || message.trim().length < 2) {
      return res.status(400).json({ message: 'Please enter a question for StayBite AI' });
    }

    const q = message.toLowerCase();
    const allListings = await Listing.find({ moderationStatus: { $ne: 'flagged' } })
      .select(
        'title listingType city area price securityDeposit pgDetails tiffinDetails nearbyLandmarks averageRating ratingBreakdown verifiedReviewsCount totalReviews isAvailable'
      )
      .lean();

    // Rank listings by relevance to the user's question so context stays focused & accurate
    const tokens = q.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
    const scored = allListings
      .map((l) => {
        const hay = `${l.title} ${l.city} ${l.area} ${l.listingType} ${
          l.pgDetails?.gender || ''
        } ${(l.pgDetails?.amenities || []).join(' ')} ${(l.tiffinDetails?.mealTypes || []).join(
          ' '
        )} ${(l.nearbyLandmarks || []).join(' ')}`.toLowerCase();

        let score = (l.verifiedReviewsCount || 0) * 2 + (l.averageRating || 0);
        for (const tok of tokens) {
          if (hay.includes(tok)) score += 6;
        }
        return { listing: l, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((s) => s.listing);

    const listingIds = scored.map((l) => l._id);
    const verifiedReviews = await Review.find({
      listing: { $in: listingIds },
      verificationStatus: 'verified',
    })
      .select('listing title comment overallRating')
      .lean();

    const contextData = scored.map((l) => ({
      id: l._id.toString(),
      title: l.title,
      type: l.listingType,
      city: l.city,
      area: l.area,
      monthlyPriceINR: l.price,
      depositINR: l.securityDeposit,
      available: l.isAvailable,
      nearbyLandmarks: l.nearbyLandmarks,
      averageRating: l.averageRating,
      ratingBreakdown: l.ratingBreakdown,
      verifiedReviewsCount: l.verifiedReviewsCount,
      pgDetails: l.listingType === 'pg' ? l.pgDetails : undefined,
      tiffinDetails:
        l.listingType === 'tiffin'
          ? {
              mealTypes: l.tiffinDetails?.mealTypes,
              plans: l.tiffinDetails?.plans,
              deliveryMode: l.tiffinDetails?.deliveryMode,
              pricePerMeal: l.tiffinDetails?.pricePerMeal,
            }
          : undefined,
      verifiedReviewHighlights: verifiedReviews
        .filter((r) => r.listing.toString() === l._id.toString())
        .slice(0, 2)
        .map((r) => `${r.title} (${r.overallRating}/5): ${r.comment}`),
    }));

    let answer = '';
    let recommendedIds = [];
    let source = 'gemini';
    let notice = '';

    try {
      const recentHistory = Array.isArray(history)
        ? history.slice(-4).map((h) => `${h.role}: ${h.text}`).join('\n')
        : '';

      const prompt = `You are StayBite AI, a helpful housing & tiffin advisor for students and young professionals in India.
Answer the user's question STRICTLY using ONLY the real MongoDB database listings provided below.
Rules:
- Never invent listings, prices, amenities, or ratings that are not in the JSON context.
- If no listing matches a constraint, clearly state what is closest in the database.
- Cite exact listing names, areas, monthly prices in ₹, and verified ratings/safety scores when comparing or recommending.
- Return ONLY valid JSON in this format:
{
  "answer": "Helpful, concise response in clear markdown/plain text",
  "recommendedIds": ["matching listing id strings from the context (up to 3)"]
}

${recentHistory ? `Recent conversation:\n${recentHistory}\n` : ''}
User question: "${message.trim()}"

Database listings context:
${JSON.stringify(contextData)}`;

      const aiRes = await generateJsonWithGemini(prompt);
      answer = typeof aiRes.answer === 'string' ? aiRes.answer : '';
      recommendedIds = Array.isArray(aiRes.recommendedIds) ? aiRes.recommendedIds : [];
    } catch (err) {
      source = 'fallback';
      if (err.code === 'MISSING_KEY') {
        notice =
          'GEMINI_API_KEY is not configured in server/.env. Showing top matching listings from the StayBite database.';
      } else {
        notice = classifyGeminiError(err).notice;
      }

      const top3 = scored.slice(0, 3);
      recommendedIds = top3.map((l) => l._id.toString());
      if (top3.length === 0) {
        answer = 'I could not find any matching listings in the database right now.';
      } else {
        answer = `Here are the top matching listings from StayBite:\n\n${top3
          .map(
            (l, i) =>
              `${i + 1}. **${l.title}** (${l.area}, ${l.city}) — ₹${l.price.toLocaleString(
                'en-IN'
              )}/mo | Rating: ${l.averageRating?.toFixed(1) || 'New'} (${
                l.verifiedReviewsCount || 0
              } verified reviews)`
          )
          .join('\n')}`;
      }
    }

    const recommendedListings = scored
      .filter((l) => recommendedIds.includes(l._id.toString()))
      .slice(0, 3)
      .map((l) => ({
        _id: l._id,
        title: l.title,
        listingType: l.listingType,
        city: l.city,
        area: l.area,
        price: l.price,
        averageRating: l.averageRating,
        verifiedReviewsCount: l.verifiedReviewsCount,
      }));

    return res.json({
      answer,
      recommendedListings,
      source,
      notice,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  smartSearch,
  getReviewSummary,
  chatAssistant,
};
