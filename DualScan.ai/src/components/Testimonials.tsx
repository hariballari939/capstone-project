
import React, { useRef } from "react";

interface TestimonialProps {
  content: string;
  author: string;
  role: string;
  gradient: string;
  backgroundImage?: string;
}

const testimonials: TestimonialProps[] = [{
  content: "DualScan.ai has revolutionized our radiology department. We can now provide preliminary analysis in minutes instead of hours, improving patient care significantly.",
  author: "Dr. Priya Sharma",
  role: "Chief Radiologist, Metropolitan Medical Center",
  gradient: "from-blue-700 via-indigo-800 to-purple-900",
  backgroundImage: "/background-section1.png"
}, {
  content: "The dual-model analysis has caught several cases we might have missed in our initial screening. The accuracy is impressive and it's become an essential tool.",
  author: "Dr. Rajesh Kumar",
  role: "Emergency Medicine Director, City General Hospital",
  gradient: "from-indigo-900 via-purple-800 to-orange-500",
  backgroundImage: "/background-section2.png"
}, {
  content: "DualScan.ai integrates seamlessly with our existing PACS system. The 30-second analysis time has dramatically improved our workflow efficiency.",
  author: "Dr. Kavitha Reddy",
  role: "Head of Medical Imaging, Regional Health Network",
  gradient: "from-purple-800 via-pink-700 to-red-500",
  backgroundImage: "/background-section3.png"
}, {
  content: "As a smaller clinic, we never thought advanced AI diagnostics would be accessible to us. DualScan.ai changed that with its affordable and easy-to-use platform.",
  author: "Dr. Arjun Singh",
  role: "Medical Director, Community Health Clinic",
  gradient: "from-orange-600 via-red-500 to-purple-600",
  backgroundImage: "/background-section1.png"
}];

const TestimonialCard = ({
  content,
  author,
  role,
  backgroundImage = "/background-section1.png"
}: TestimonialProps) => {
  return <div className="bg-cover bg-center rounded-lg p-8 h-full flex flex-col justify-between text-white transform transition-transform duration-300 hover:-translate-y-2 relative overflow-hidden" style={{
    backgroundImage: `url('${backgroundImage}')`
  }}>
    <div className="absolute top-0 right-0 w-24 h-24 bg-white z-10"></div>

    <div className="relative z-0">
      <p className="text-xl mb-8 font-medium leading-relaxed pr-20">{`"${content}"`}</p>
      <div>
        <h4 className="font-semibold text-xl">{author}</h4>
        <p className="text-white/80">{role}</p>
      </div>
    </div>
  </div>;
};

const Testimonials = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  return <section className="py-12 bg-white relative" id="testimonials" ref={sectionRef}> {/* Reduced from py-20 */}
    <div className="section-container opacity-0 animate-on-scroll">
      <div className="flex items-center gap-4 mb-6">
        <div className="pulse-chip">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-pulse-500 text-white mr-2">04</span>
          <span>Testimonials</span>
        </div>
      </div>

      <h2 className="text-5xl font-display font-bold mb-12 text-left">What others say</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {testimonials.map((testimonial, index) => <TestimonialCard key={index} content={testimonial.content} author={testimonial.author} role={testimonial.role} gradient={testimonial.gradient} backgroundImage={testimonial.backgroundImage} />)}
      </div>
    </div>
  </section>;
};

export default Testimonials;
