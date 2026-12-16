import Script from "next/script";

/**
 * Google Analytics and the Facebook Pixel, driven by the SEO settings.
 *
 * Both IDs were already stored and editable in the admin panel but were
 * never read, so the fields looked configured while nothing was being
 * measured. An empty field loads nothing at all, which is what a site in
 * development wants.
 */
export default function SiteAnalytics({
  googleAnalyticsId,
  facebookPixelId,
}: {
  googleAnalyticsId?: string;
  facebookPixelId?: string;
}) {
  /* A mistyped id would inject whatever was pasted into a script tag, so
     each one has to look like the thing it claims to be. */
  const ga = /^G-[A-Z0-9]+$/i.test(googleAnalyticsId ?? "")
    ? googleAnalyticsId
    : null;

  const pixel = /^\d{6,20}$/.test(facebookPixelId ?? "")
    ? facebookPixelId
    : null;

  if (!ga && !pixel) return null;

  return (
    <>
      {ga && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${ga}');`}
          </Script>
        </>
      )}

      {pixel && (
        <>
          <Script id="fb-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${pixel}');
fbq('track', 'PageView');`}
          </Script>

          {/* For visitors with JavaScript off. */}
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              alt=""
              src={`https://www.facebook.com/tr?id=${pixel}&ev=PageView&noscript=1`}
            />
          </noscript>
        </>
      )}
    </>
  );
}
