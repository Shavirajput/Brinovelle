import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND_IMAGES } from '../../data/catalog';
import { BrinovelleMark } from '../layout/BrinovelleMark';
import { EditorialImage } from '../ui/EditorialImage';

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
  children: React.ReactNode;
}

export function AuthLayout({
  eyebrow,
  title,
  subtitle,
  image = BRAND_IMAGES.heroCampaign,
  imageAlt = 'Brinovelle London contemporary wool overcoat photographed along pale Portland limestone columns',
  imageCaption = 'Autumn / Winter Edit · London',
  children,
}: AuthLayoutProps) {
  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
        {/* Form Column */}
        <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between border border-[#B8AA9D]/55 bg-[#F6F1EA] p-6 sm:p-10 lg:p-12">
          <div className="space-y-8">
            {/* Editorial Brand Header */}
            <div className="space-y-5 pb-6 border-b border-[#B8AA9D]/50">
              <Link
                to="/"
                aria-label="Brinovelle Home"
                className="inline-flex items-center gap-2.5 text-[#191719] hover:text-[#5A1F2B] transition-colors"
              >
                <BrinovelleMark className="w-4 h-4 text-[#5A1F2B]" />
                <span className="font-editorial text-xl tracking-[0.22em] uppercase">
                  Brinovelle
                </span>
              </Link>

              <div className="space-y-2">
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">{eyebrow}</p>
                <h1 className="font-editorial text-3xl sm:text-4xl text-[#191719] leading-[1.08] text-balance">
                  {title}
                </h1>
                <p className="text-sm text-[#524B4C] leading-relaxed">{subtitle}</p>
              </div>
            </div>

            {/* Auth Form Body */}
            {children}
          </div>

          {/* Transparent Demo Authentication Disclosure */}
          <div className="mt-8 pt-5 border-t border-[#B8AA9D]/45 text-[11px] text-[#524B4C] leading-relaxed">
            Demo Authentication Preview · Passwords are never stored in plain text and no external
            emails are transmitted. Production launches connect to a dedicated backend identity
            provider.
          </div>
        </div>

        {/* Desktop Editorial Fashion Campaign Column */}
        <aside className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between bg-[#EFE9DF] border border-[#B8AA9D]/45 overflow-hidden">
          <div className="relative flex-1 min-h-[560px]">
            <EditorialImage
              src={image}
              alt={imageAlt}
              fallbackTitle="Brinovelle London"
              eager
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#191719]/80 via-[#191719]/35 to-transparent p-10 text-[#F6F1EA]">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#F6F1EA]/85">
                {imageCaption}
              </p>
              <p className="font-editorial text-3xl mt-2 leading-snug max-w-md">
                Modern dressing, thoughtfully considered.
              </p>
              <p className="mt-2 text-xs text-[#F6F1EA]/80 max-w-md leading-relaxed">
                Manage your wardrobe wishlist, saved London & international addresses, and sizing
                preferences in one quiet space.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
