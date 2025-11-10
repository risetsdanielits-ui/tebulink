'use client';

export default function HowItWorks() {
  const steps = [
    {
      id: 1,
      title: 'Create an Account',
      description: 'Sign up for a free account to get started with Tebulink.',
      icon: (
        <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
        </svg>
      )
    },
    {
      id: 2,
      title: 'Upload a Photo',
      description: 'Take a photo of your sugarcane plant or upload an existing one from your device.',
      icon: (
        <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
        </svg>
      )
    },
    {
      id: 3,
      title: 'Get Instant Analysis',
      description: 'Our AI will analyze the image and identify any diseases or issues with your crop.',
      icon: (
        <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path>
        </svg>
      )
    },
    {
      id: 4,
      title: 'Receive Recommendations',
      description: 'Get detailed reports and expert recommendations to treat and prevent diseases.',
      icon: (
        <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
        </svg>
      )
    }
  ];

  return (
    <div id="how-it-works" className="py-20 bg-gray-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1332&q=80')] bg-fixed bg-cover bg-center opacity-5"></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16" data-aos="fade-up">
          <h2 className="text-3xl font-bold text-dark mb-4">How Tebulink Works</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">Get started with Tebulink in just a few simple steps to protect your sugarcane crops effectively.</p>
        </div>

        <div className="relative
        ">
          {/* Timeline line */}
          <div className="hidden md:block absolute left-1/2 h-full w-0.5 bg-gray-200"></div>
          
          {/* Steps */}
          <div className="space-y-12 md:space-y-20">
            {steps.map((step, index) => (
              <div 
                key={step.id}
                className={`relative flex flex-col md:flex-row items-center ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                data-aos={index % 2 === 0 ? 'fade-right' : 'fade-left'}
                data-aos-delay={index * 100}
              >
                {/* Step content */}
                <div className={`md:w-1/2 ${index % 2 === 0 ? 'md:pr-16' : 'md:pl-16'} mb-8 md:mb-0`}>
                  <div className="bg-white p-6 rounded-xl shadow-md">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{step.title}</h3>
                    <p className="text-gray-600">{step.description}</p>
                  </div>
                </div>
                
                {/* Step number and icon */}
                <div className="absolute left-1/2 transform -translate-x-1/2 md:translate-x-0 md:left-auto md:right-1/2 md:-mr-6 z-10 flex items-center justify-center w-12 h-12 rounded-full bg-white border-4 border-primary shadow-md">
                  <span className="text-primary font-bold">{step.id}</span>
                </div>
                
                {/* Icon on the other side for mobile */}
                <div className="md:hidden mt-6">
                  <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto">
                    {step.icon}
                  </div>
                </div>
                
                {/* Empty div for spacing on the other side in desktop */}
                <div className="hidden md:block md:w-1/2">
                  <div className="w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center mx-auto">
                    {step.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* CTA */}
        <div className="mt-16 text-center" data-aos="fade-up">
          <h3 className="text-2xl font-semibold text-gray-900 mb-4">Ready to get started?</h3>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">Join thousands of farmers who trust Tebulink to protect their sugarcane crops.</p>
          <a
            href="#get-started"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200"
          >
            Try Tebulink Free
          </a>
        </div>
      </div>
    </div>
  );
}
