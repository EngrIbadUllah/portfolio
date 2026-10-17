'use client';

import { motion } from 'framer-motion';
import { Star, Quote, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] },
});

const DEFAULT_TESTIMONIALS = [
  {
    id: 'test-1',
    name: 'Dr. Alaf Khan',
    role: 'Medical Director',
    company: 'Dr. Alaf Khan Clinic',
    content: 'Ibad Ullah built our complete clinic management platform and website. Patient inquiries and WhatsApp appointment bookings increased noticeably within weeks.',
    rating: 5,
    verified: true,
  },
  {
    id: 'test-2',
    name: 'Faculty Academic Reviewer',
    role: 'Software Engineering Faculty',
    company: 'Air University Islamabad',
    content: 'The architectural design of Campusora demonstrates solid software engineering fundamentals, clear role-based access control, and impressive execution.',
    rating: 5,
    verified: true,
  },
];

export default function Testimonials({ data }) {
  const testimonialsList = Array.isArray(data) && data.length > 0 ? data : DEFAULT_TESTIMONIALS;

  return (
    <section id="testimonials" className="py-28 relative overflow-hidden bg-white border-b border-black/[0.06]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-16">
          <motion.div {...fadeUp(0)}>
            <span className="editorial-eyebrow">Client Endorsements</span>
          </motion.div>
          <motion.h2 {...fadeUp(0.06)} className="display-lg font-heading text-[#0B0C0E] mt-2">
            Verified Client &amp; <span className="text-[#4263EB]">Partner Feedback.</span>
          </motion.h2>
          <motion.p {...fadeUp(0.12)} className="text-slate-600 text-base mt-2.5">
            Direct feedback from collaborating organizations, businesses, and academic advisors.
          </motion.p>
        </div>

        {/* Testimonials Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonialsList.map((item, index) => (
            <motion.div
              key={item.id || index}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="p-7 rounded-2xl bg-slate-50 border border-black/[0.08] flex flex-col justify-between group hover:border-[#4263EB]/40 hover:bg-white hover:shadow-lg transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(item.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#4263EB]/30" />
                </div>

                <p className="text-sm text-slate-700 leading-relaxed italic mb-6">
                  &ldquo;{item.content}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-black/[0.06] flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-full overflow-hidden bg-[#4263EB]/10 border border-[#4263EB]/30 flex items-center justify-center text-[#4263EB] shrink-0 font-bold text-xs">
                  {item.avatar ? (
                    <Image
                      src={item.avatar}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <span>{item.name?.charAt(0) || 'U'}</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-[#0B0C0E] truncate">
                      {item.name}
                    </h4>
                    {item.verified && (
                      <CheckCircle2 className="w-3 h-3 text-[#4263EB] shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-[#4263EB] font-medium truncate">{item.role}</p>
                  <p className="text-[10px] text-slate-500 truncate">{item.company}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
