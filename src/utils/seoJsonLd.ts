import { useEffect } from 'react';
import { NewsItem } from '../constants';
import { ComparisonPreset, LiveCoupon } from '../data/platformData';

const JSONLD_SCRIPT_ID = 'whsk-dynamic-seo-jsonld';

/**
 * Dynamically injects or updates rich Schema.org JSON-LD (NewsArticle, SoftwareApplication,
 * Offer, FAQPage) inside document.head based on the currently viewed article or category.
 */
export function useDynamicSeoJsonLd(params: {
  article: NewsItem | null;
  activeCategory: string | null;
  coupons: LiveCoupon[];
  featuredComparison: ComparisonPreset | null;
}) {
  const { article, activeCategory, coupons, featuredComparison } = params;

  useEffect(() => {
    if (typeof document === 'undefined') return;

    try {
      const existing = document.getElementById(JSONLD_SCRIPT_ID);
      if (existing) existing.remove();

      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = JSONLD_SCRIPT_ID;

      const baseUrl = 'https://webdehepseek.com';
      const safeCoupons = Array.isArray(coupons) ? coupons : [];
      const topCoupon = safeCoupons[0];

      const graph: Record<string, unknown>[] = [];

      if (article) {
        const canonical = String(article.canonicalUrl || `${baseUrl}/?haber=${encodeURIComponent(article.slug || article.id || 'haber')}`);
        graph.push({
          '@type': 'NewsArticle',
          '@id': `${canonical}#article`,
          headline: String(article.title ?? 'WebdeHepSeeK Analizi'),
          description: String(article.excerpt ?? ''),
          image: [String(article.imageUrl ?? '')].filter(Boolean),
          datePublished: '2026-04-15T09:00:00+03:00',
          dateModified: new Date().toISOString(),
          articleSection: String(article.category ?? 'Teknoloji & Kodlama'),
          author: {
            '@type': 'Person',
            name: String(article.author ?? 'WebdeHepSeeK Editör Masası')
          },
          publisher: {
            '@type': 'Organization',
            name: 'WebdeHepSeeK',
            url: baseUrl
          },
          mainEntityOfPage: canonical
        });

        graph.push({
          '@type': 'SoftwareApplication',
          '@id': `${canonical}#software`,
          name: String(article.affiliateCta?.title || `${article.category || 'Teknoloji'} Önerilen Araç`),
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web, macOS, Windows, Linux',
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: '4.8',
            ratingCount: String(120 + (Number(article.sharesCount) || 45))
          },
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: String(article.affiliateCta?.link || baseUrl)
          }
        });

        graph.push({
          '@type': 'FAQPage',
          '@id': `${canonical}#faq`,
          mainEntity: [
            {
              '@type': 'Question',
              name: `${String(article.title ?? 'Bu içerik')} için en güncel karar özeti nedir?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: String(article.executiveSummary || article.excerpt || '')
              }
            },
            {
              '@type': 'Question',
              name: `${String(article.category ?? 'Teknoloji')} alanında aktif indirim kuponu var mı?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: topCoupon
                  ? `Evet, ${String(topCoupon.brand ?? '')} için ${String(topCoupon.code ?? '')} kodu (${String(topCoupon.discountRate ?? '')}) topluluk tarafından doğrulanmıştır.`
                  : 'Canlı Kuponlar sekmesinde güncel ve doğrulanmış yazılım indirim kodları yayınlanmaktadır.'
              }
            }
          ]
        });
      } else {
        const pageUrl = activeCategory
          ? `${baseUrl}/?kategori=${encodeURIComponent(activeCategory)}`
          : baseUrl;

        if (topCoupon) {
          graph.push({
            '@type': 'Offer',
            '@id': `${pageUrl}#offer-${String(topCoupon.id ?? 'top')}`,
            name: String(topCoupon.title ?? 'Aktif Fırsat'),
            description: String(topCoupon.description ?? ''),
            category: String(topCoupon.category ?? 'Canlı Kuponlar'),
            priceCurrency: 'TRY',
            price: '0',
            availability: 'https://schema.org/InStock',
            url: String(topCoupon.affiliateUrl || baseUrl)
          });
        }

        if (featuredComparison) {
          graph.push({
            '@type': 'SoftwareApplication',
            '@id': `${pageUrl}#comparison-${String(featuredComparison.id ?? 'featured')}`,
            name: String(featuredComparison.title ?? 'X vs Y Kıyaslama'),
            applicationCategory: 'DeveloperApplication',
            operatingSystem: 'Web',
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: '4.7',
              ratingCount: String((Number(featuredComparison.worthItVotes) || 0) + (Number(featuredComparison.expensiveVotes) || 0))
            }
          });
        }

        graph.push({
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          mainEntity: [
            {
              '@type': 'Question',
              name: activeCategory
                ? `${activeCategory} sekmesinde hangi doğrulanmış içerikler bulunur?`
                : 'WebdeHepSeeK üzerinde hangi teknoloji ve fırsat modülleri yer alır?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'WebdeHepSeeK; teknoloji & kodlama, yapay zeka ajanları, otomasyon, canlı doğrulanmış kuponlar, X vs Y programatik kıyaslamalar ve finans gündemini tek platformda sunar.'
              }
            }
          ]
        });
      }

      script.textContent = JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@graph': graph
        },
        null,
        2
      );

      document.head.appendChild(script);
    } catch {
      // Never allow Schema.org script injection to break rendering
    }

    return () => {
      const cleanup = document.getElementById(JSONLD_SCRIPT_ID);
      if (cleanup) cleanup.remove();
    };
  }, [article, activeCategory, coupons, featuredComparison]);
}
