export const ACCESS_MESSAGES = {
  ROLES_LOADED: 'نقش‌ها دریافت شد',
  ROLE_SAVED: 'نقش ذخیره شد',
  ROLE_DELETED: 'نقش حذف شد',
  ROLE_NOT_FOUND: 'نقش پیدا نشد',
  ROLE_NAME_TAKEN: 'نقشی با این نام وجود دارد',
  ROLE_IN_USE: 'این نقش به کاربرانی داده شده؛ اول نقش آن‌ها را عوض کنید',
  ROLE_LIMIT: 'تعداد نقش‌ها به سقف رسیده است',
  ROLE_BASE_INVALID: 'نقش پایه فقط مدیر یا کارشناس می‌تواند باشد',
  ROLE_FIELD_INVALID: 'این فیلد در این بخش قابل مخفی‌کردن نیست',
  OPTIONS_LOADED: 'گزینه‌های ماتریس دسترسی دریافت شد',
  ASSIGNED: 'نقش کاربر به‌روز شد',
  USER_INVALID: 'کاربر انتخاب‌شده عضو فعال سازمان نیست',
  OWNER_FIXED: 'نقش مالک سازمان قابل تغییر نیست',
  ONLY_FULL_MANAGERS:
    'نقش‌ها و شعب را فقط مالک یا مدیری که نقش سفارشی ندارد تغییر می‌دهد',
  UNITS_LOADED: 'شعب و واحدها دریافت شد',
  UNIT_SAVED: 'شعبه یا واحد ذخیره شد',
  UNIT_DELETED: 'شعبه یا واحد حذف شد',
  UNIT_NOT_FOUND: 'شعبه یا واحد پیدا نشد',
  UNIT_HAS_CHILDREN: 'اول واحدهای زیرمجموعه را حذف یا جابه‌جا کنید',
  UNIT_PARENT_INVALID: 'این والد باعث چرخه یا عمق بیش از حد می‌شود',
  UNIT_LIMIT: 'تعداد شعب و واحدها به سقف رسیده است',
  MEMBERS_SAVED: 'اعضای شعبه یا واحد ذخیره شد',
  PRESET_OPERATOR: 'اپراتور',
  PRESET_SUPERVISOR: 'سرپرست',
  PRESET_SALES_MANAGER: 'مدیر فروش',
  PRESET_SYSTEM_ADMIN: 'راهبر سیستم',
} as const;

/** Display names of the role presets (12.01), by preset key. */
export const PRESET_NAMES: Readonly<Record<string, string>> = {
  operator: ACCESS_MESSAGES.PRESET_OPERATOR,
  supervisor: ACCESS_MESSAGES.PRESET_SUPERVISOR,
  sales_manager: ACCESS_MESSAGES.PRESET_SALES_MANAGER,
  system_admin: ACCESS_MESSAGES.PRESET_SYSTEM_ADMIN,
};
