
# Detailed, genuine-sounding reviews for seeding
POSITIVE_REVIEWS = [
    "The way this integrates with our existing CI/CD pipeline is nothing short of widely impressive. We cut our deployment times by 40% in the first week.",
    "Finally, a tool that understands what developers actually need. The CLI is intuitive, and the web dashboard gives just the right amount of visibility.",
    "I was skeptical at first, but the documentation is top-notch. I had the entire system running in a sandbox environment in under 30 minutes.",
    "The real-time collaboration features are a game changer for our remote team. It feels like we are in the same room.",
    "Customer support is incredibly responsive. I reported a minor bug and they had a hotfix deployed within 4 hours. Unheard of!",
    "The data visualization widgets are beautiful out of the box. Saved our frontend team weeks of work.",
    "Cost-effective and scalable. We went from 100 to 100k requests per day without a single hiccup.",
    "Security compliance was a breeze with their automated audit reports. specific feature for enterprise is gold.",
    "The API is well-designed and follows RESTful standards perfectly. A joy to consume.",
    "This platform has completely transformed how we handle incident response. The noise reduction is real.",
    "I love the dark mode! But seriously, the UX is polished and responsive.",
    "The predictive analytics are actually useful, unlike other tools that just throw random numbers at you.",
    "Onboarding new team members is so much faster now that we use this for knowledge management.",
    "The free tier is generous enough to really test the waters, and upgrading was seamless.",
    "An absolute must-have for any SRE team. It paid for itself in downtime prevention alone.",
    "The community around this product is vibrant and helpful. found answers to detailed questions on their discord immediately.",
    "It handles edge cases in data processing that our in-house solution always choked on.",
    "The automated testing framework integrated here catches regressions we missed for months.",
    "Clean code, clean interface, clean results. Highly recommended.",
    "From a CTO perspective, the governance controls give me the peace of mind I need without slowing down the devs."
]

MIXED_REVIEWS = [
    "The core functionality is great, but the reporting features feel a bit underbaked. expecting more granular filters.",
    "It works well for small projects, but we started seeing performance degradation once we hit 50k records.",
    "Great concept, but the UI is a bit cluttered. It takes too many clicks to perform common actions.",
    "Integration was smooth for AWS, but the Azure support seems to be lagging behind.",
    "Good tool, but the pricing jump from 'Team' to 'Enterprise' is too steep for mid-sized startups.",
    "The mobile app is buggy compared to the web version. Crash on startup occasionally.",
    "Documentation is decent but improved search would help. I struggle to find specific API parameters.",
    "It does what it says on the tin, but I miss the customization options found in legacy tools.",
    "Notifications can be spammy if you don't spend an hour configuring them properly.",
    "The AI suggestions are hit or miss. Sometimes brilliant, sometimes hallucinatory.",
    "Solid reliability, but the initial setup curve is steeper than advertised.",
    "Love the features, hate the billing dashboard. It's confusing to track usage credits.",
    "API rate limits are a bit restrictive on the lower tiers, hindering our load testing.",
    "The new update broke some backward compatibility. They fixed it fast, but it was scary.",
    "Good for devs, but non-technical stakeholders find the dashboard hard to interpret."
]

CRITICAL_REVIEWS = [
    "I really wanted to like this, but the downtime we experienced last week was unacceptable for a 'production-ready' tool.",
    "The documentation is severely outdated. I wasted 3 hours debugging an auth flow that had changed months ago.",
    "Customer support took 3 days to respond to a critical severity ticket. Not enterprise grade.",
    "The UI is incredibly laggy on datasets larger than 10MB. It basically freezes the browser.",
    "They promised SSO integration in the sales call, but it's actually a paid add-on for the most expensive tier.",
    "The export functionality is broken. It corrupts CSV files with special characters.",
    "Way too much boilerplate code required to get a simple 'Hello World' running.",
    "Privacy concerns: why does this CLI tool need to ping their servers on every command?",
    "The learning curve is a wall. You need a PhD in this specific tool to configure it correctly.",
    "We cancelled our subscription. The features they released in the last 6 months have added zero value to us.",
    "The 'AI' features are just a gimmick. They add latency without solving the actual problem.",
    " buggy and unstable. We lost data during a migration and there was no backup mechanism.",
    "The search function is useless. It never returns the relevant logs.",
    "Their status page showed 'All Systems Operational' while our entire team was locked out.",
    "Avoid if you need compliance. They are missing key certifications."
]

# Categories and their specific keywords to inject
CATEGORY_KEYWORDS = {
    "DevTools": ["API", "CI/CD", "cli", "latency", "deployment", "stack", "debug", "audit", "integration"],
    "Productivity": ["workflow", "collaboration", "task", "ui", "ux", "mobile", "sync", "notification"],
    "Data": ["pipeline", "analytics", "visualization", "dataset", "query", "dashboard", "export"],
    "Security": ["compliance", "audit", "sso", "permissions", "encryption", "vulnerability"],
    "Marketing": ["campaign", "analytics", "conversion", "lead", "attribution", "social", "email"],
    "Sales": ["crm", "pipeline", "forecast", "lead", "contact", "integration", "outreach"]
}
