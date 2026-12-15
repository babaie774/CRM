/** Column names of lead rows in event lists, ad exports and other CRMs (02.02). */
export const LEAD_IMPORT_ALIASES: Record<string, string[]> = {
  email: ['ایمیل', 'پست الکترونیک', 'email', 'e-mail'],
  city: ['شهر', 'city'],
  source: ['منبع', 'منبع لید', 'نحوه آشنایی', 'کانال', 'source', 'channel'],
  topic: [
    'موضوع',
    'موضوع درخواست',
    'علاقه‌مندی',
    'رویداد',
    'topic',
    'interest',
  ],
  need: ['نیاز', 'توضیحات', 'یادداشت', 'notes', 'need', 'description'],
  budget: ['بودجه', 'budget'],
};
