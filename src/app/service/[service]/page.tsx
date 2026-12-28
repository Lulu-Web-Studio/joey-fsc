import React from 'react'
import ServiceHero from '@/components/service/ServiceHero';
import ServiceInfo from '@/components/service/ServiceInfo';
import LearnMore from '@/components/service/LearnMore';
import CTA from '@/components/CTA';
import {Metadata} from 'next';
import {notFound} from 'next/navigation';
import PatientGuide from '@/components/service/PatientGuide';
import {RELATED_SERVICES} from '@/config/service-guides';
import {sanityFetch} from '@/sanity/lib/live';
import {client} from '@/sanity/lib/client';
import {SERVICE_QUERY, SERVICE_SEO_QUERY, ALL_SERVICE_SLUGS_QUERY, ALL_SERVICES_QUERY} from '@/sanity/queries/services';
import type {Service} from '@/types/sanity';
import {getImageUrl} from '@/sanity/lib/image';
import {pageMetadata} from '@/lib/metadata';
import FaqList from '@/components/areas/FaqList';
import ServiceAreasList from '@/components/service/ServiceAreasList';
import {SchemaMarkup} from '@/components/SchemaMarkup';
import {breadcrumbSchema, faqSchema} from '@/lib/schema';
import {ALL_AREA_SERVICE_ROUTES_QUERY} from '@/sanity/queries/areaServicePages';
import {areaHref, areasForService, type Faq} from '@/config/areas';
import {getServicePageOverride, SERVICES, type ServiceSlug} from '@/config/services';

export const revalidate = 3600;

export async function generateStaticParams() {
    const services = await client.fetch<{slug: string}[]>(ALL_SERVICE_SLUGS_QUERY);

    return services.filter((service) => Boolean(service.slug)).map((service) => ({
        service: service.slug,
    }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{service: string}>
}): Promise<Metadata> {
    const {service} = await params;
    const {data: serviceData} = await sanityFetch({
        query: SERVICE_SEO_QUERY,
        params: {slug: service},
        stega: false,
    });
    const pageOverride = getServicePageOverride(service);

    if (serviceData) {
        return pageMetadata(
            pageOverride?.metaTitle || serviceData.seo?.title || `${serviceData.serviceTitle} | Facial Surgery Center`,
            pageOverride?.metaDescription || serviceData.seo?.description || serviceData.description,
            `/service/${service}`,
        );
    }

    notFound();
}

export default async function ServicePage({
    params,
}: {
    params: Promise<{service: string}>
}) {
    const {service} = await params;

    const {data: serviceData} = await sanityFetch({
        query: SERVICE_QUERY,
        params: {slug: service},
    });

    const {data: allServices} = await sanityFetch({
        query: ALL_SERVICES_QUERY,
    });
    const {data: areaServiceRoutes} = await sanityFetch({
        query: ALL_AREA_SERVICE_ROUTES_QUERY,
        stega: false,
    });
    const pageOverride = getServicePageOverride(service);

    if (!serviceData) notFound();

    const serviceEntries = (allServices || []) as Array<Partial<Service> & {_id: string} | null | undefined>;

    const serviceList: Service[] = serviceEntries
        .filter((entry): entry is Partial<Service> & {_id: string} => Boolean(entry))
        .map((entry, index) => ({
            _id: entry._id,
            serviceTitle: entry.serviceTitle || 'Service',
            slug: entry.slug || `service-${index}`,
            description: getServicePageOverride(entry.slug || '')?.description || entry.description || '',
            coverImage: entry.coverImage || {},
            order: entry.order ?? index,
        }));

    const currentService = {
        _id: serviceData._id,
        serviceTitle: pageOverride?.title || serviceData.serviceTitle || 'Service',
        // Plain name (no "in Fairfield County, CT" suffix) for contexts that
        // interpolate it into a sentence or a label alongside other location
        // text — using the full geo-inclusive title there reads as broken
        // ("Schedule Your Dental Implants in Fairfield County, CT Appointment
        // Today") or repeats the county three times on one page.
        shortTitle: pageOverride?.shortTitle || serviceData.serviceTitle || SERVICES[service as ServiceSlug]?.name || 'Service',
        slug: serviceData.slug || service,
        description: pageOverride?.description || serviceData.description || '',
        coverImage: serviceData.coverImage || {},
        serviceTitle2: pageOverride?.sectionTitle || serviceData.serviceTitle2 || serviceData.serviceTitle || 'Service',
        // Fall back a whole paragraph at a time, not field-by-field — an
        // override's title must never end up paired with the CMS's text
        // (or vice versa) just because one field happened to be empty.
        paragraph1: {
            title: (pageOverride?.paragraph1 ?? serviceData.paragraph1)?.title || '',
            text: (pageOverride?.paragraph1 ?? serviceData.paragraph1)?.text || '',
            image: serviceData.paragraph1?.image || null,
        },
        paragraph2: {
            title: (pageOverride?.paragraph2 ?? serviceData.paragraph2)?.title || '',
            text: (pageOverride?.paragraph2 ?? serviceData.paragraph2)?.text || '',
            image: serviceData.paragraph2?.image || null,
        },
        ctaText: serviceData.ctaText || undefined,
        faqs: [
            ...(pageOverride?.faqs || []),
            ...((serviceData.faqs || []) as Faq[]).filter(
                (faq) => !pageOverride?.faqs.some(
                    (overrideFaq) => overrideFaq.question.toLowerCase() === faq.question.toLowerCase(),
                ),
            ),
        ],
    };

    const relatedSlugs = RELATED_SERVICES[service as ServiceSlug] || [];
    const relatedServices = relatedSlugs
        .map((slug) => serviceList.find((entry) => entry.slug === slug))
        .filter((entry): entry is Service => Boolean(entry));

    const servingAreas = areasForService(service as ServiceSlug);
    const townsWithDedicatedPage = new Set(
        ((areaServiceRoutes || []) as {townSlug: string; serviceSlug: string}[])
            .filter((route) => route.serviceSlug === service)
            .map((route) => route.townSlug),
    );
    const dedicatedPages = Object.fromEntries(
        servingAreas
            .filter((area) => townsWithDedicatedPage.has(area.slug))
            .map((area) => [area.slug, `${areaHref(area)}/${service}`]),
    );

    return (
        <div className='min-h-screen'>
            <div className='p-4 sm:p-8'>
                <ServiceHero
                    title={currentService.serviceTitle}
                    description={currentService.description}
                    imageSrc={getImageUrl(currentService.coverImage, '/images/placeholder.webp')}
                    className='mt-32'
                />
            </div>
            <div>
                <ServiceInfo
                    infoHeader={currentService.serviceTitle2}
                    title1={currentService.paragraph1.title}
                    title2={currentService.paragraph2.title}
                    description1={currentService.paragraph1.text}
                    description2={currentService.paragraph2.text}
                    imageSrc1={getImageUrl(currentService.paragraph1.image, '/images/placeholder.webp')}
                    imageSrc2={getImageUrl(currentService.paragraph2.image, '/images/placeholder.webp')}
                />
            </div>
            <PatientGuide service={service as ServiceSlug} />
            {relatedServices.length > 0 && <LearnMore services={relatedServices} />}
            <SchemaMarkup
                data={breadcrumbSchema([
                    {name: 'Home', path: '/'},
                    {name: currentService.shortTitle, path: `/service/${service}`},
                ])}
            />
            <SchemaMarkup data={faqSchema(currentService.faqs)} />
            <FaqList
                title={`${currentService.shortTitle} questions`}
                faqs={currentService.faqs}
            />
            <div className='pt-10'>
                <ServiceAreasList
                    serviceTitle={currentService.shortTitle}
                    areas={servingAreas}
                    dedicatedPages={dedicatedPages}
                />
            </div>
            <div>
                <CTA ctaText={currentService.ctaText} serviceTitle={currentService.shortTitle} />
            </div>
        </div>
    );
}
