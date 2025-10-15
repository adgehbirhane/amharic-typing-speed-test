import Link from 'next/link';

export default function AboutPage() {
  return (
     <div className="py-8 px-6 flex flex-row justify-around align-center ">
      <div className="max-w-4xl mx-auto text-center">
        <div className="text-center mb-8 p-8">
          <h3 className="text-lg font-medium text-main mb-2">የአማርኛ መተየብ ፍጥነት ፈተና</h3>
          <h4 className="text-md font-medium text-sub">Amharic Typing Speed Test</h4>
        </div>

        <div className="space-y-16">
          <div className="bg-sub-alt/20 rounded-lg p-6">
            <p className="text-sub leading-relaxed mb-4">
              ይህ በአማርኛ ቋንቋ ልዩ ሁኔታ የተዘጋጀ የመተየብ ፍጥነት ፈተና ነው።
              የአማርኛ መተየብ ክህሎትዎን እንዲለማመዱ እና እንዲያሻሽሉ ይረዳዎታል፣
              በተጨማሪም በደቂቃ ቃላትዎን (WPM) እና ትክክለኛነትዎን ይለካል።
            </p>
            <p className="text-sub leading-relaxed text-sm">
              <strong>English:</strong> This is a typing speed test specifically designed for the Amharic language.
              It helps you practice and improve your Amharic typing skills while measuring
              your words per minute (WPM) and accuracy.
            </p>
          </div>

          <div className="bg-sub-alt/20 rounded-lg p-6">
            <h3 className="text-lg font-medium text-main mb-2">ለምን አማርኛ?</h3>
            <p className="text-sub leading-relaxed">
              አማርኛ በኢትዮጵያ ውስጥ በብዛት ከሚነገሩ ቋንቋዎች አንዱ ሲሆን
              የፌዴራል መንግሥት የስራ ቋንቋ ሆኖ ያገለግላል። በአማርኛ የሚዘጋጁ
              ዲጂታል ይዘቶች እየጨመሩ በመምጣታቸው፣ ሰዎች በዚህ ውብ ፊደል
              በብቃት መተየብ የሚችሉበት ፍላጎት እየጨመረ ነው።
            </p>
          </div>

          <div className="bg-sub-alt/20 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-main mb-4">እንዴት እንደሚጠቀሙ</h2>
            <h3 className="text-lg font-medium text-sub mb-3">How to Use</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-main font-medium mb-2">በአማርኛ</h4>
                <ol className="text-sub space-y-2">
                  <li>1. የአማርኛ ቁልፍ ሰሌዳ አቀማመጥ መጫን ያረጋግጡ</li>
                  <li>2. በኮምፒውተርዎ ላይ ወደ አማርኛ ግቤት ሁነታ ይቀይሩ</li>
                  <li>3. የሚመርጡትን የፈተና ማዋቀሪያ ይምረጡ</li>
                  <li>4. በጽሁፍ አካባቢ ላይ ጠቅ ያድርጉ ወይም መተየብ ይጀምሩ</li>
                  <li>5. በመጀመሪያ ትክክለኛነት ላይ ያተኩሩ፣ ፍጥነት በተፈጥሮ ይመጣል</li>
                </ol>
              </div>
              <div>
                <h4 className="text-main font-medium mb-2">In English</h4>
                <ul className="text-sub space-y-2">
                  <li>• Make sure you have an Amharic keyboard layout installed</li>
                  <li>• Switch to Amharic input mode on your computer</li>
                  <li>• Choose your preferred test configuration (language, mode, difficulty)</li>
                  <li>• Click on the text area or start typing to begin</li>
                  <li>• Focus on accuracy first, speed will come naturally</li>
                  <li>• Use both Amharic and English texts for practice</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link href="/">
              <button className="config-button px-6 py-2 bg-main text-bg-color hover:opacity-80 transition-opacity rounded-lg">
                የመተየብ ፈተና ጀምር
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
