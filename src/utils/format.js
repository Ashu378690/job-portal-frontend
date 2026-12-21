export function formatSalary(min, max) {
  if (!min && !max) return 'Not disclosed'
  const f = (n) => '₹' + Number(n).toLocaleString('en-IN')
  if (min && max) return `${f(min)} - ${f(max)}`
  return f(min || max)
}

export function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatJobType(type) {
  return type ? type.replace('_', ' ').toLowerCase() : ''
}