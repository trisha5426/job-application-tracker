/**
 * Loads fictional demo data so the UI has something to show.
 * Refuses to run on a non-empty collection unless you pass --force,
 * because it deletes every existing application first.
 */
import 'dotenv/config';
import { Application } from '../models/Application.js';
import { connectDB, disconnectDB } from '../config/db.js';

const today = new Date();
const daysAgo = (n) => new Date(today.getTime() - n * 24 * 60 * 60 * 1000);
const daysAhead = (n) => new Date(today.getTime() + n * 24 * 60 * 60 * 1000);

// Every company, person and link below is invented for the demo.
const demoApplications = [
  { company: 'Northwind Labs', role: 'Frontend Engineer (React)', status: 'interview', workMode: 'hybrid', location: 'Pune', source: 'linkedin', appliedOn: daysAgo(21), salary: '12-15 LPA', jobUrl: 'https://example.com/northwind/frontend', nextStep: 'Technical round 2 with the platform team', nextStepOn: daysAhead(2), notes: 'Round 1 was a 45 minute React debugging exercise.' },
  { company: 'Cobalt Systems', role: 'Backend Engineer (Node.js)', status: 'applied', workMode: 'remote', location: 'Remote (India)', source: 'wellfound', appliedOn: daysAgo(9), salary: '14-18 LPA', jobUrl: 'https://example.com/cobalt/backend', nextStep: 'Follow up if no reply by Friday', nextStepOn: daysAhead(3), notes: 'Take-home is a small REST service with tests.' },
  { company: 'Fernway Health', role: 'Full Stack Developer', status: 'offer', workMode: 'onsite', location: 'Bengaluru', source: 'referral', appliedOn: daysAgo(34), salary: '16 LPA', jobUrl: 'https://example.com/fernway/fullstack', nextStep: 'Reply to the offer email with questions', nextStepOn: daysAhead(1), notes: 'Referred by a former classmate. Offer letter arrived by email.' },
  { company: 'Brightline Retail', role: 'Junior Software Engineer', status: 'rejected', workMode: 'onsite', location: 'Gurugram', source: 'company-site', appliedOn: daysAgo(28), salary: '', jobUrl: 'https://example.com/brightline/jse', notes: 'Rejected after the online assessment. Two DSA questions, ran out of time on the second.' },
  { company: 'Kestrel Analytics', role: 'Data Engineer (Intern)', status: 'applied', workMode: 'hybrid', location: 'Hyderabad', source: 'linkedin', appliedOn: daysAgo(5), salary: '40,000/month', jobUrl: 'https://example.com/kestrel/intern', nextStep: 'Send the SQL exercise', nextStepOn: daysAhead(4), notes: 'Internship with a conversion path.' },
  { company: 'Mango Tree Media', role: 'Web Developer', status: 'wishlist', workMode: 'remote', location: 'Remote', source: 'other', appliedOn: daysAgo(1), salary: '', jobUrl: 'https://example.com/mangotree/web', nextStep: 'Tailor the resume before applying', nextStepOn: daysAhead(6), notes: 'Small studio. The posting asks for a portfolio link.' },
  { company: 'Orbital Freight', role: 'Software Engineer I', status: 'interview', workMode: 'onsite', location: 'Chennai', source: 'linkedin', appliedOn: daysAgo(14), salary: '13-16 LPA', jobUrl: 'https://example.com/orbital/swe1', nextStep: 'System design round', nextStepOn: daysAhead(5), notes: 'The interview went deep on database indexing.' },
  { company: 'Pinewood Fintech', role: 'Associate Developer', status: 'rejected', workMode: 'hybrid', location: 'Mumbai', source: 'wellfound', appliedOn: daysAgo(40), salary: '', jobUrl: 'https://example.com/pinewood/associate', notes: 'Role was closed after the first round.' },
  { company: 'Quartz Interactive', role: 'React Developer', status: 'applied', workMode: 'remote', location: 'Remote (India)', source: 'linkedin', appliedOn: daysAgo(3), salary: '10-13 LPA', jobUrl: 'https://example.com/quartz/react', notes: 'Studio that builds browser games. Small team.' },
  { company: 'Riverbend EdTech', role: 'Frontend Intern', status: 'wishlist', workMode: 'remote', location: 'Remote', source: 'referral', appliedOn: daysAgo(2), salary: '25,000/month', jobUrl: 'https://example.com/riverbend/intern', nextStep: 'Ask the recruiter if the role is still open', nextStepOn: daysAhead(7), notes: 'The product team is small, so the role covers both UI and API work.' },
  { company: 'Saffron Cloud', role: 'Platform Engineer (Graduate)', status: 'applied', workMode: 'hybrid', location: 'Noida', source: 'company-site', appliedOn: daysAgo(11), salary: '15 LPA', jobUrl: 'https://example.com/saffron/platform', nextStep: 'Wait for the assessment link', nextStepOn: daysAhead(8), notes: 'Assessment is 90 minutes, three sections.' },
  { company: 'Tessellate Robotics', role: 'Embedded Software Intern', status: 'wishlist', workMode: 'onsite', location: 'Coimbatore', source: 'other', appliedOn: daysAgo(6), salary: '', jobUrl: 'https://example.com/tessellate/intern', notes: 'Mostly C. A stretch from web work, but worth applying.' },
];

async function seed() {
  const force = process.argv.includes('--force');
  const connection = await connectDB(process.env.MONGO_URI);

  const database = connection.name;
  const host = connection.host;
  const collection = Application.collection.collectionName;

  // MongoDB's own databases are never a place to write demo records.
  if (!database || ['admin', 'local', 'config'].includes(database)) {
    console.error(`Refusing to seed the "${database}" database.`);
    console.error('Point MONGO_URI at your own database, for example ...mongodb.net/job-tracker.');
    await disconnectDB();
    process.exitCode = 1;
    return;
  }

  const existing = await Application.countDocuments();

  // Default behaviour is additive and safe: if anything is already there,
  // stop and change nothing.
  if (existing > 0 && !force) {
    console.log(`This database already has ${existing} application(s) in ${database}.${collection}. Nothing was changed.`);
    console.log('For the 12 demo records instead, run: npm run seed:force');
    console.log('That deletes the records above first, and it cannot be undone.');
    await disconnectDB();
    return;
  }

  // Only the explicit --force path deletes anything, and it says what first.
  if (existing > 0) {
    console.log('');
    console.log('  Deleting records:');
    console.log(`    host        ${host}`);
    console.log(`    database    ${database}`);
    console.log(`    collection  ${collection}`);
    console.log(`    records     ${existing}`);
    console.log('');
    const removed = await Application.deleteMany({});
    console.log(`Deleted ${removed.deletedCount} record(s).`);
  }

  const created = await Application.insertMany(demoApplications);

  console.log(`Inserted ${created.length} demo applications into ${database}.${collection} on ${host}.`);
  console.log('All demo companies, people and links are fictional.');
  await disconnectDB();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error.message);
  await disconnectDB();
  process.exit(1);
});
