import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
    static targets = ['recherche', 'categorie', 'carte', 'vide'];

    // Enlève les accents pour que "epice" trouve aussi "épice"
    normaliser(texte) {
        return texte.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    }

    filtrer() {
        const recherche = this.normaliser(this.rechercheTarget.value);
        const categorie = this.categorieTarget.value;
        let nbVisibles = 0;

        this.carteTargets.forEach(carte => {
            const ingredients = this.normaliser(carte.dataset.ingredients);
            const okIngredient = recherche === '' || ingredients.includes(recherche);
            const okCategorie = categorie === '' || carte.dataset.categorie === categorie;

            carte.hidden = !(okIngredient && okCategorie);
            if (!carte.hidden) nbVisibles++;
        });

        this.videTarget.hidden = nbVisibles > 0;
    }
}
