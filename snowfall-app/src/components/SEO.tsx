import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
}

const SEO = ({ title, description }: SEOProps) => {
    const defaultTitle = `Himachal, Uttarakhand, Kashmir Snowfall Status Today | 5-Year Prediction | ${new Date().getFullYear()} Snow Watch`;
    const defaultDescription = "Get the live snowfall status for Gulmarg, Manali, Auli and more. View today's snow report and our 5-year historical prediction for your perfect winter trip.";

    const pageTitle = title || defaultTitle;
    const pageDescription = description || defaultDescription;

    // Schema Markup
    const schemaData = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "LocalBusiness",
                "name": "Snow Watch India",
                "description": "Real-time snowfall tracking and predictions for Indian winter destinations.",
                "areaServed": ["Himachal Pradesh", "Kashmir", "Uttarakhand"],
                "priceRange": "$$"
            },
            {
                "@type": "WebPage",
                "name": pageTitle,
                "description": pageDescription,
                "url": window.location.href
            },
            {
                "@type": "FAQPage",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": "Where does the snowfall data come from?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "We use the Open-Meteo API for real-time weather data and historical snowfall records from the past 5 years."
                        }
                    },
                    {
                        "@type": "Question",
                        "name": "How accurate are the snow predictions?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "Our 'Next Likely Snow' prediction is based on a 5-year historical analysis of snowfall patterns for the specific date and location."
                        }
                    },
                    {
                        "@type": "Question",
                        "name": "How often is the data updated?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "The live weather data is updated in real-time whenever you refresh the dashboard."
                        }
                    }
                ]
            }
        ]
    };

    return (
        <Helmet>
            <title>{pageTitle}</title>
            <meta name="description" content={pageDescription} />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <script type="application/ld+json">
                {JSON.stringify(schemaData)}
            </script>
        </Helmet>
    );
};

export default SEO;
