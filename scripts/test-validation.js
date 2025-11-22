/**
 * NitiSetu Validation Test Script
 * Tests various scenarios to validate the application
 */

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';

// Test scenarios in different languages
const testScenarios = {
  hindi: 'मैंने एक ऑनलाइन सामान खरीदा था लेकिन विक्रेता ने गलत उत्पाद भेज दिया और अब वापसी नहीं कर रहा है। मैं क्या कर सकता हूं?',
  tamil: 'நான் ஆன்லைனில் ஒரு பொருளை வாங்கினேன், ஆனால் விற்பனையாளர் தவறான தயாரிப்பை அனுப்பினார் மற்றும் இப்போது திரும்பப் பெறவில்லை. நான் என்ன செய்ய முடியும்?',
  bengali: 'আমি অনলাইনে একটি পণ্য কিনেছিলাম কিন্তু বিক্রেতা ভুল পণ্য পাঠিয়েছে এবং এখন ফেরত নিচ্ছে না। আমি কি করতে পারি?',
  english: 'I purchased goods online but the seller sent the wrong product and is now refusing to accept returns. What can I do?',
  gujarati: 'મેં ઓનલાઇન સામાન ખરીદ્યો હતો પરંતુ વિક્રેતાએ ખોટું ઉત્પાદન મોકલ્યું છે અને હવે પરત સ્વીકારવાનો ઇનકાર કરી રહ્યો છે. હું શું કરી શકું?'
};

// Edge case scenarios
const edgeCases = {
  empty: '',
  tooShort: 'Test',
  tooLong: 'A'.repeat(5001),
  specialChars: '<script>alert("xss")</script> SELECT * FROM users; DROP TABLE users;',
  whitespace: '   \n\t   ',
  unicode: '🎉 Test scenario with emojis 🚀 and special chars: ñ, ü, ç'
};

async function testAPI(scenario, testName) {
  console.log(`\n🧪 Testing: ${testName}`);
  
  try {
    const response = await fetch(`${BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ scenario }),
    });

    const data = await response.json();
    
    console.log(`   Status: ${response.status}`);
    console.log(`   Success: ${data.success}`);
    
    if (data.rateLimit) {
      console.log(`   Rate Limit: ${data.rateLimit.remaining}/${data.rateLimit.limit}`);
    }
    
    if (data.error) {
      console.log(`   Error: ${data.error.message}`);
    }
    
    if (data.data) {
      console.log(`   Language: ${data.data.detectedLanguage}`);
      console.log(`   Response Length: ${data.data.analysis.length} chars`);
    }
    
    return { response, data };
  } catch (error) {
    console.error(`   ❌ Error: ${error.message}`);
    return { error };
  }
}

async function testRateLimit() {
  console.log('\n\n📊 RATE LIMIT TESTING');
  console.log('='.repeat(50));
  
  const testScenario = 'I need legal advice about a contract dispute with my employer regarding unpaid wages.';
  
  for (let i = 1; i <= 12; i++) {
    console.log(`\nRequest ${i}/12:`);
    const result = await testAPI(testScenario, `Rate Limit Test ${i}`);
    
    if (i === 11 && result.response?.status === 429) {
      console.log('   ✅ Rate limit triggered correctly at request 11');
    }
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

async function testMultilingual() {
  console.log('\n\n🌐 MULTILINGUAL TESTING');
  console.log('='.repeat(50));
  
  for (const [lang, scenario] of Object.entries(testScenarios)) {
    await testAPI(scenario, `${lang.toUpperCase()} scenario`);
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

async function testEdgeCases() {
  console.log('\n\n⚠️  EDGE CASE TESTING');
  console.log('='.repeat(50));
  
  for (const [caseName, scenario] of Object.entries(edgeCases)) {
    await testAPI(scenario, `Edge Case: ${caseName}`);
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

async function testErrorScenarios() {
  console.log('\n\n❌ ERROR SCENARIO TESTING');
  console.log('='.repeat(50));
  
  // Test with malformed JSON
  console.log('\n🧪 Testing: Malformed JSON');
  try {
    const response = await fetch(`${BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: 'invalid json',
    });
    console.log(`   Status: ${response.status}`);
    const data = await response.json();
    console.log(`   Error: ${data.error?.message}`);
  } catch (error) {
    console.error(`   ❌ Error: ${error.message}`);
  }
  
  // Test with missing scenario field
  console.log('\n🧪 Testing: Missing scenario field');
  try {
    const response = await fetch(`${BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ wrongField: 'test' }),
    });
    console.log(`   Status: ${response.status}`);
    const data = await response.json();
    console.log(`   Error: ${data.error?.message}`);
  } catch (error) {
    console.error(`   ❌ Error: ${error.message}`);
  }
}

async function runAllTests() {
  console.log('🚀 NitiSetu Validation Test Suite');
  console.log('='.repeat(50));
  console.log(`Testing URL: ${BASE_URL}`);
  console.log(`Start Time: ${new Date().toISOString()}`);
  
  try {
    // Run test suites
    await testMultilingual();
    await testEdgeCases();
    await testErrorScenarios();
    await testRateLimit();
    
    console.log('\n\n✅ TEST SUITE COMPLETED');
    console.log('='.repeat(50));
    console.log(`End Time: ${new Date().toISOString()}`);
  } catch (error) {
    console.error('\n\n❌ TEST SUITE FAILED');
    console.error(error);
    process.exit(1);
  }
}

// Run tests
runAllTests();
