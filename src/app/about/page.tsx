import Link from 'next/link';

export default function AboutPage() {
  return (
     <div className="py-8 px-6 flex flex-row justify-around align-center">
      <div className="max-w-4xl mx-auto text-center">
        <div className="text-center mb-8 p-8">
          <h3 className="text-lg font-medium text-main mb-2">Amharic Typing Speed Test</h3>
        </div>

        <div className="space-y-16">
          <div className="bg-sub-alt/20 rounded-lg p-6">
            <p className="text-sub leading-relaxed">
              This is a typing speed test specifically designed for the Amharic language.
              It helps you practice and improve your Amharic typing skills while measuring
              your words per minute (WPM) and accuracy.
            </p>
          </div>

          <div className="bg-sub-alt/20 rounded-lg p-6">
            <h3 className="text-lg font-medium text-main mb-2">Why Amharic?</h3>
            <p className="text-sub leading-relaxed">
              Amharic is one of the most widely spoken languages in Ethiopia and serves
              as the working language of the federal government. With the increasing
              digitization of content in Amharic, there&apos;s a growing need for people
              to type efficiently in this beautiful script.
            </p>
          </div>

          <div className="bg-sub-alt/20 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-main mb-4">How to Use</h2>
            <ol className="text-sub space-y-2">
              <li>1. Make sure you have an Amharic keyboard layout installed</li>
              <li>2. Switch to Amharic input mode on your computer</li>
              <li>3. Choose your preferred test configuration</li>
              <li>4. Click on the text area or start typing to begin</li>
              <li>5. Focus on accuracy first, speed will come naturally</li>
            </ol>
          </div>

          <div className="text-center">
            <Link href="/">
              <button className="config-button px-6 py-2 bg-main text-bg-color hover:opacity-80 transition-opacity rounded-lg">
                start typing test
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
