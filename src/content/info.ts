// Texts of the information pages (/haqqinda, /qaydalar, /mexfilik) in all three languages.
// Long texts live here instead of the dictionary so a page reads as one piece.
import type { Lang } from "../i18n/dictionary";
import type { InfoTopic } from "../lib/router";

export interface InfoText {
  title: string;
  lead: string;
  sections: { title: string; points: string[] }[];
}

export const INFO: Record<InfoTopic, Record<Lang, InfoText>> = {
  haqqinda: {
    az: {
      title: "RENTACARR.AZ necə işləyir?",
      lead: "RENTACARR.AZ Azərbaycanda avtomobil kirayəsi elanlarının saytıdır. Rentakar şirkətləri və şəxsi sahiblər elan yerləşdirir, siz isə qiyməti, depoziti və şərtləri müqayisə edib sahiblə birbaşa əlaqə saxlayırsınız.",
      sections: [
        {
          title: "Kirayə götürən üçün",
          points: [
            "Marka, şəhər, qiymət, il və digər filtrlərlə uyğun avtomobili tapın.",
            "Elan səhifəsində günlük, həftəlik və aylıq qiyməti, depoziti və yürüş limitini görün.",
            "«Nömrəni göstər» və ya WhatsApp ilə sahiblə birbaşa danışın. Sayt vasitəçi deyil və komissiya almır.",
            "Bəyəndiyiniz elanları seçilmişlərə əlavə edin, 3 avtomobilə qədər müqayisə edin.",
          ],
        },
        {
          title: "Avtomobil sahibi üçün",
          points: [
            "E-poçtla qeydiyyatdan keçin, əlaqə nömrənizi kabinetdə yazın.",
            "«Yeni elan» ilə avtomobilin məlumatını, şəkillərini və şərtlərini əlavə edin.",
            "Elan yoxlanışdan sonra kataloqda görünür. Dəyişiklik edəndə yenidən yoxlanılır.",
            "Elanı istənilən vaxt dayandırmaq və ya silmək olar.",
          ],
        },
      ],
    },
    en: {
      title: "How does RENTACARR.AZ work?",
      lead: "RENTACARR.AZ is a classifieds site for car rental in Azerbaijan. Rental companies and private owners post listings; you compare prices, deposits and terms and contact the owner directly.",
      sections: [
        {
          title: "For renters",
          points: [
            "Find the right car with filters for brand, city, price, year and more.",
            "See the daily, weekly and monthly price, the deposit and the mileage limit on the listing page.",
            "Talk to the owner directly with «Show number» or WhatsApp. The site is not a middleman and takes no commission.",
            "Save the listings you like and compare up to 3 cars.",
          ],
        },
        {
          title: "For car owners",
          points: [
            "Sign up with your email and add your contact number in the cabinet.",
            "Use «New listing» to add the car's details, photos and terms.",
            "A listing appears in the catalogue after review. It is reviewed again after changes.",
            "You can pause or delete a listing at any time.",
          ],
        },
      ],
    },
    ru: {
      title: "Как работает RENTACARR.AZ?",
      lead: "RENTACARR.AZ — сайт объявлений об аренде автомобилей в Азербайджане. Прокатные компании и частные владельцы размещают объявления, а вы сравниваете цены, залог и условия и связываетесь с владельцем напрямую.",
      sections: [
        {
          title: "Для арендатора",
          points: [
            "Найдите подходящий автомобиль по марке, городу, цене, году и другим фильтрам.",
            "На странице объявления видны цена за день, неделю и месяц, залог и лимит пробега.",
            "Свяжитесь с владельцем напрямую через «Показать номер» или WhatsApp. Сайт не посредник и не берёт комиссию.",
            "Добавляйте понравившиеся объявления в избранное и сравнивайте до 3 автомобилей.",
          ],
        },
        {
          title: "Для владельца автомобиля",
          points: [
            "Зарегистрируйтесь по e-mail и укажите контактный номер в кабинете.",
            "Через «Новое объявление» добавьте данные автомобиля, фото и условия.",
            "Объявление появляется в каталоге после проверки. После изменений проверяется снова.",
            "Объявление можно приостановить или удалить в любой момент.",
          ],
        },
      ],
    },
  },
  qaydalar: {
    az: {
      title: "Kirayə qaydaları",
      lead: "Bu qaydalar elan yerləşdirənlər və avtomobil kirayə götürənlər üçündür. Kirayə müqaviləsi sahib ilə kirayəçi arasında bağlanır.",
      sections: [
        {
          title: "Elan yerləşdirərkən",
          points: [
            "Elanda yalnız real, kirayəyə hazır avtomobil olmalıdır; şəkillər həmin avtomobilə aid olmalıdır.",
            "Qiymət, depozit, yürüş limiti və tələblər düzgün yazılmalıdır.",
            "Adi hesabla eyni anda bir aktiv elan yerləşdirmək olar. Daha çox lazımdırsa, bizə yazın.",
            "Yanlış, təkrar və ya qanunsuz elanlar xəbərdarlıqsız silinə bilər.",
          ],
        },
        {
          title: "Kirayə götürərkən",
          points: [
            "Avtomobili, sənədləri və sığortanı yerində yoxlayın, müqaviləni oxuyun.",
            "Avtomobili görməmiş qabaqcadan pul köçürməyin.",
            "Təhvil zamanı avtomobilin vəziyyətini şəkillə qeyd edin.",
          ],
        },
      ],
    },
    en: {
      title: "Rental rules",
      lead: "These rules are for people who post listings and people who rent cars. The rental agreement is made between the owner and the renter.",
      sections: [
        {
          title: "When posting a listing",
          points: [
            "A listing must be a real car ready to rent; the photos must show that car.",
            "The price, deposit, mileage limit and requirements must be correct.",
            "A regular account can have one active listing at a time. Write to us if you need more.",
            "False, duplicate or illegal listings may be removed without notice.",
          ],
        },
        {
          title: "When renting",
          points: [
            "Check the car, its papers and insurance in person and read the agreement.",
            "Do not send money in advance before you have seen the car.",
            "Take photos of the car's condition at handover.",
          ],
        },
      ],
    },
    ru: {
      title: "Правила аренды",
      lead: "Эти правила для тех, кто размещает объявления, и для тех, кто берёт автомобиль в аренду. Договор аренды заключается между владельцем и арендатором.",
      sections: [
        {
          title: "При размещении объявления",
          points: [
            "В объявлении должен быть реальный автомобиль, готовый к аренде; фото должны быть этого автомобиля.",
            "Цена, залог, лимит пробега и требования должны быть указаны верно.",
            "Обычный аккаунт может иметь одно активное объявление одновременно. Если нужно больше, напишите нам.",
            "Ложные, повторные или незаконные объявления могут быть удалены без предупреждения.",
          ],
        },
        {
          title: "При аренде",
          points: [
            "Проверьте автомобиль, документы и страховку на месте, прочитайте договор.",
            "Не переводите деньги заранее, пока не увидели автомобиль.",
            "При передаче сфотографируйте состояние автомобиля.",
          ],
        },
      ],
    },
  },
  mexfilik: {
    az: {
      title: "Məxfilik",
      lead: "RENTACARR.AZ yalnız saytın işləməsi üçün lazım olan məlumatı saxlayır.",
      sections: [
        {
          title: "Nə saxlanılır",
          points: [
            "Hesab üçün: e-poçt, ad və şifrənin təhlükəsiz izi (şifrənin özü saxlanılmır).",
            "Elan üçün: avtomobilin məlumatı, şəkilləri və sizin yazdığınız əlaqə nömrəsi.",
            "Seçilmişlər, son baxılanlar və saxlanmış axtarışlar yalnız sizin brauzerinizdə qalır.",
          ],
        },
        {
          title: "Nə görünür",
          points: [
            "Elandakı əlaqə nömrəsi ziyarətçi «Nömrəni göstər» basanda görünür.",
            "E-poçtunuz başqalarına göstərilmir və satılmır.",
            "Hesabınızı və məlumatınızı silmək üçün bizə yazın.",
          ],
        },
      ],
    },
    en: {
      title: "Privacy",
      lead: "RENTACARR.AZ keeps only the information the site needs to work.",
      sections: [
        {
          title: "What is kept",
          points: [
            "For an account: email, name and a secure hash of the password (the password itself is not kept).",
            "For a listing: the car's details, photos and the contact number you entered.",
            "Favourites, recently viewed cars and saved searches stay in your browser only.",
          ],
        },
        {
          title: "What is shown",
          points: [
            "The contact number on a listing appears when a visitor presses «Show number».",
            "Your email is not shown to others and is not sold.",
            "Write to us to delete your account and data.",
          ],
        },
      ],
    },
    ru: {
      title: "Конфиденциальность",
      lead: "RENTACARR.AZ хранит только те данные, которые нужны для работы сайта.",
      sections: [
        {
          title: "Что хранится",
          points: [
            "Для аккаунта: e-mail, имя и защищённый хеш пароля (сам пароль не хранится).",
            "Для объявления: данные автомобиля, фото и указанный вами контактный номер.",
            "Избранное, недавно просмотренные и сохранённые поиски хранятся только в вашем браузере.",
          ],
        },
        {
          title: "Что видно",
          points: [
            "Контактный номер в объявлении виден, когда посетитель нажимает «Показать номер».",
            "Ваш e-mail не показывается другим и не продаётся.",
            "Чтобы удалить аккаунт и данные, напишите нам.",
          ],
        },
      ],
    },
  },
};
