const sample = [
  ['BlueOrbit Labs', 'Software Developer Intern', 'Hyderabad', 'Interview', 'Hybrid', 3, 2, 'Prepare React and API questions.'],
  ['Northstar Digital', 'Frontend Intern', 'Bengaluru', 'Applied', 'Remote', 4, 5, 'Follow up with the recruiter.'],
  ['PixelWorks', 'Full Stack Developer', 'Chennai', 'Offer', 'On-site', 6, null, 'Review the offer details.'],
  ['Vertex Studio', 'Backend Developer Intern', 'Pune', 'Applied', 'Hybrid', 8, 4, 'Submitted through careers portal.'],
  ['CloudHarbor', 'QA Engineer Intern', 'Hyderabad', 'Rejected', 'Remote', 10, null, 'Request feedback if available.'],
  ['Greenfield Systems', 'AI Engineering Intern', 'Visakhapatnam', 'Interview', 'On-site', 12, 1, 'Revise Python fundamentals.'],
];
const date = delta => {
  const d = new Date();
  d.setDate(d.getDate() + delta);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};

export function sampleApplications() {
  return sample.map(([company, role, location, status, mode, days, followUp, notes]) => ({
    company, role, location, status, mode, appliedDate: date(-days),
    followUpDate: followUp === null ? '' : date(followUp), notes, url: '',
  }));
}
