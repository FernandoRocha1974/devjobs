module.exports = {
    seleccionarSkills: (seleccionadas = [], opciones) => {

        const skills = ['HTML5', 'CSS3', 'CSSGrid', 'Flexbox', 'JavaScript', 
                        'jQuery', 'Node', 'Angular', 'VueJS', 'ReactJS', 'React Hooks', 
                        'Redux', 'Apollo', 'GraphQL', 'TypeScript', 'PHP', 'Laravel', 
                        'Symfony', 'Python', 'Django', 'ORM', 'Sequelize', 'Mongoose', 
                        'SQL', 'MVC', 'SASS', 'WordPress'];

        let html = '';

        skills.forEach(skill => {
            html += `<li ${seleccionadas.includes(skill) ? 'class="activo"' : ''}>${skill}</li>`;
        });

        return opciones.fn().html = html;
    },
    tipoContrato: (seleccionado, opciones) => {
        return opciones.fn(this).replace(new RegExp(` value="${seleccionado}"`), `$& selected`);
        /*
        const tipos = ['freelance', 'part-time', 'full-time'];
        let html = '';
        tipos.forEach(tipo => {
            html += `<option value="${tipo}" ${tipo === seleccionado ? 'selected' : ''}>${tipo.charAt(0).toUpperCase() + tipo.slice(1).replace('-', ' ')}</option>`;
        });
        return opciones.fn().html = html;
        */
    },
    mostrarAlertas: (errores = {}, alertas) => {
        const categoria = Object.keys(errores);

        let html = '';

        if(categoria.length){
            errores[categoria].forEach(error => {
                html += `
                <div class="alerta ${categoria}">
                    ${error}
                </div>
                `;
            });
        }
        
        return alertas.fn().html = html;
    }
};