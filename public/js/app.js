import axios from "axios";
import Swal from "sweetalert2";


document.addEventListener('DOMContentLoaded', () => {
    // Initialize tooltips
    const skills = document.querySelectorAll('.lista-conocimientos');
    
    //Limpiar la alertas
    let alertas = document.querySelector('.alertas');
    if(alertas) {
        // setTimeout(() => {
        //     alertas.remove();
        // }, 3000);
        limpiarAlertas();
    }

    if(skills) {
        skills.forEach(skill => {
            skill.addEventListener('click', agregarSkills);
        });

        //Set skills seleccionados en el hidden input
        skillsSeleccionados();
    }

    //Eliminar vacantes
    const vacantesListado = document.querySelector('.panel-administracion');
    
    if(vacantesListado) {
        vacantesListado.addEventListener('click', accionesListado);
    }

});

const skills = new Set();

const agregarSkills = (e) => {
    if(e.target.tagName === 'LI') {
        if(e.target.classList.contains('activo')) {
            //quitar del set y quitar la clase
            skills.delete(e.target.textContent);
            e.target.classList.remove('activo');
        } else {
            //agregar al set y agregar la clase
            skills.add(e.target.textContent);
            e.target.classList.add('activo');
        }
    } 

    console.log(skills);
    const inputSkills = document.querySelector('#skills');
    if (inputSkills) {
        inputSkills.value = Array.from(skills);
    }
}

const skillsSeleccionados = () => {
    const seleccionados = Array.from(document.querySelectorAll('.lista-conocimientos .activo'));

    seleccionados.forEach(seleccionado => {
        skills.add(seleccionado.textContent);
    });
    
    //Inyectarlo en el hidden
    const inputSkills = document.querySelector('#skills');
    if (inputSkills) {
        inputSkills.value = Array.from(skills);
    }
}

const limpiarAlertas = () => {
    const alertas = document.querySelector('.alertas');

    const interval = setInterval(() => {
        if(alertas && alertas.children.length > 0) {
            alertas.removeChild(alertas.children[0]);
        } else if(alertas.children.length == 0) {
            alertas.parentElement.removeChild(alertas);
            clearInterval(interval);
        }
    }
    , 3000);
}

//Eliminar vacantes
const accionesListado = (e) => {
    e.preventDefault();

    // Buscar el ancestro <a> con data-eliminar
    //const eliminarBtn = e.target.closest('a[data-eliminar]');
    const eliminarBtn = e.target.dataset.eliminar;

    if (eliminarBtn) {
        const id = eliminarBtn;
        console.log(id);

        //Eliminar la vacante
        Swal.fire({
            title: "Confirmar Eliminación ?",
            text: "Una vez eliminada, no se podrá recuperar la vacante",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Sí, eliminar!",
            cancelButtonText: "No, cancelar"
        }).then((result) => {
            if (result.isConfirmed) {
                //Enviar la petición a axios
                const url = `${location.origin}/vacantes/eliminar/${id}`;

                axios.delete(url, { params: { url } })
                    .then(function (respuesta) {
                        console.log(respuesta);
                        
                        if (respuesta.status === 200) {
                            Swal.fire({
                                icon: "success",
                                title: respuesta.data.mensaje,
                                text: "Vacante eliminada correctamente"
                            });
                            //Eliminar del DOM
                            e.target.parentElement.parentElement.parentElement.removeChild(e.target.parentElement.parentElement);
                        }
                    })
                    .catch(() => {
                        Swal.fire({
                            icon: "error",
                            title: "Hubo un error",
                            text: "No se pudo eliminar la vacante"
                        });
                    });
            }
        });
    } else if (e.target.tagName === 'A') {
        window.location.href = e.target.href;
    }

}