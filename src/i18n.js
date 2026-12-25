import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: {
                translation: {
                    common: {
                        actions: 'Actions',
                        delete: 'Delete',
                        edit: 'Edit',
                        save: 'Save',
                        back: 'Back',
                        yes: 'Yes',
                        no: 'No',
                        total: 'Total',
                        items: 'items',
                    },
                    permissions: {
                        management: 'Permission Management',
                        addPermission: 'Add Permission',
                        editPermission: 'Edit Permission',
                        user: 'User',
                        menuItem: 'Menu Item',
                        deleteConfirm: 'Are you sure you want to delete this permission?',
                        deleteSuccess: 'Permission deleted successfully',
                        createSuccess: 'Permission created successfully',
                        updateSuccess: 'Permission updated successfully',
                        failedDelete: 'Failed to delete permission',
                        failedLoad: 'Failed to load data',
                        failedSave: 'Failed to save permission',
                        searchPlaceholder: 'Search by user or menu name...',
                        canView: 'Can View',
                        canCreate: 'Can Create',
                        canEdit: 'Can Edit',
                        canDelete: 'Can Delete',
                    },
                    login: {
                        welcomeBack: 'Welcome Back',
                        subtitle: 'Please enter your details to sign in',
                        enterCredentials: 'Enter Credentials',
                        email: 'Email Address',
                        emailPlaceholder: 'Enter your email address',
                        emailRequired: 'Email address is required',
                        password: 'Password',
                        passwordPlaceholder: 'Enter your password',
                        passwordRequired: 'Password is required',
                        signInButton: 'Sign In',
                        signingIn: 'Signing in...',
                        footer: 'Forgot Password?',
                        loginFailed: 'Invalid credentials',
                        rememberMe: 'Remember me',
                    }
                }
            },
            am: {
                translation: {
                    login: {
                        welcomeBack: 'እንኳን ደህና መጡ',
                        subtitle: 'እባክዎ ለመግባት ዝርዝሮችዎን ያስገቡ',
                        enterCredentials: 'መለያዎን ያስገቡ',
                        email: 'የኢሜል አድራሻ',
                        emailPlaceholder: 'የኢሜል አድራሻዎን ያስገቡ',
                        emailRequired: 'የኢሜል አድራሻ ያስፈልጋል',
                        password: 'የይለፍ ቃል',
                        passwordPlaceholder: 'የይለፍ ቃልዎን ያስገቡ',
                        passwordRequired: 'የይለፍ ቃል ያስፈልጋል',
                        signInButton: 'ግባ',
                        signingIn: 'በመግባት ላይ...',
                        footer: 'የይለፍ ቃል ረስተዋል?',
                        loginFailed: 'የተሳሳተ ስልክ ቁጥር ወይም የይለፍ ቃል',
                        rememberMe: 'አስታውሰኝ',
                    }
                }
            }
        },
        lng: 'en',
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false,
        },
    });

export default i18n;
