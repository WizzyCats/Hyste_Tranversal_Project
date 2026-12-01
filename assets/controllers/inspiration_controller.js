import { Controller } from '@hotwired/stimulus';

const API = 'https://www.themealdb.com/api/json/v1/1';

export default class extends Controller {
    static targets = ['recherche', 'resultats', 'message'];

    connect() {
        this.hasard(); // une première idée dès l'arrivée sur la page
    }

    async hasard() {
        await this.charger(`${API}/random.php`);
    }

    async rechercher() {
        const terme = this.rechercheTarget.value.trim();
        if (terme === '') return;
        await this.charger(`${API}/search.php?s=${encodeURIComponent(terme)}`);
    }

    async charger(url) {
        this.afficherMessage('Chargement…');
        this.resultatsTarget.replaceChildren();

        try {
            const reponse = await fetch(url);
            if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
            const donnees = await reponse.json();

            if (!donnees.meals) {
                this.afficherMessage('Aucune recette trouvée, essaie un autre mot (en anglais).');
                return;
            }

            this.afficherMessage(null);
            donnees.meals.slice(0, 12).forEach(plat => {
                this.resultatsTarget.appendChild(this.creerCarte(plat));
            });
        } catch (erreur) {
            this.afficherMessage("Impossible de joindre l'API, réessaie plus tard.");
        }
    }

    creerCarte(plat) {
        const carte = document.createElement('article');
        carte.className = 'carte';

        const img = document.createElement('img');
        img.src = `${plat.strMealThumb}/medium`;
        img.alt = plat.strMeal;
        img.loading = 'lazy';
        img.width = 400;
        img.height = 250;

        const contenu = document.createElement('div');
        contenu.className = 'carte-contenu';

        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = plat.strArea;

        const titre = document.createElement('h2');
        titre.textContent = plat.strMeal;

        const infos = document.createElement('p');
        infos.textContent = plat.strCategory;

        contenu.append(badge, titre, infos);

        if (plat.strSource || plat.strYoutube) {
            const lien = document.createElement('a');
            lien.href = plat.strSource || plat.strYoutube;
            lien.target = '_blank';
            lien.rel = 'noopener noreferrer';
            lien.textContent = 'Voir la recette →';
            contenu.append(lien);
        }

        carte.append(img, contenu);
        return carte;
    }

    afficherMessage(texte) {
        this.messageTarget.hidden = texte === null;
        this.messageTarget.textContent = texte ?? '';
    }
}
