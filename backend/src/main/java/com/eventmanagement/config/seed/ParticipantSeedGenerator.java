package com.eventmanagement.config.seed;

import com.eventmanagement.entity.Participant;
import com.eventmanagement.repository.ParticipantRepository;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class ParticipantSeedGenerator {

    private static final int SEED_PARTICIPANT_COUNT = 500;

    private static final String[] FIRST_NAMES = {
            "Ana", "Bruno", "Carla", "Diego", "Elena", "Felipe", "Gabriela", "Henrique", "Isabela", "João",
            "Karen", "Lucas", "Mariana", "Nicolas", "Olivia", "Paulo", "Rafael", "Sofia", "Thiago", "Valentina",
            "William", "Yasmin", "André", "Beatriz", "Carlos", "Daniela", "Eduardo", "Fernanda", "Gustavo", "Helena",
            "Igor", "Juliana", "Kevin", "Laura", "Marcos", "Natalia", "Oscar", "Patricia", "Ricardo", "Sabrina",
            "Tomás", "Vanessa", "Xavier", "Amanda", "Benjamin", "Camila", "David", "Emily", "Fabio", "Grace"
    };

    private static final String[] LAST_NAMES = {
            "Alves", "Barbosa", "Cardoso", "Dias", "Ferreira", "Gomes", "Henrique", "Ibrahim", "Johnson", "Klein",
            "Lima", "Martins", "Nogueira", "Oliveira", "Pereira", "Ribeiro", "Santos", "Teixeira", "Uchoa", "Vieira",
            "Walker", "Xavier", "Young", "Zimmerman", "Andrade", "Bennett", "Costa", "Duarte", "Evans", "Fischer",
            "Garcia", "Harris", "Ingram", "Jackson", "Keller", "Lopez", "Mendes", "Nguyen", "Olsen", "Patel",
            "Quinn", "Roberts", "Silva", "Torres", "Underwood", "Vargas", "White", "Yamada", "Zanetti", "Brown"
    };

    private final ParticipantRepository participantRepository;

    public ParticipantSeedGenerator(ParticipantRepository participantRepository) {
        this.participantRepository = participantRepository;
    }

    public List<Participant> generateSeedParticipants() {
        List<Participant> participants = new ArrayList<>(SEED_PARTICIPANT_COUNT);

        for (int index = 1; index <= SEED_PARTICIPANT_COUNT; index++) {
            Participant participant = new Participant();
            participant.setName(buildName(index));
            participant.setEmail("seed+" + index + "@eventflow.local");
            participants.add(participant);
        }

        return participantRepository.saveAll(participants);
    }

    private String buildName(int index) {
        String firstName = FIRST_NAMES[index % FIRST_NAMES.length];
        String lastName = LAST_NAMES[(index * 7) % LAST_NAMES.length];
        return firstName + " " + lastName;
    }
}
